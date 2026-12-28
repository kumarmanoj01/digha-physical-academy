
import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { z } from "zod";

import { contactSchema } from "@/lib/validation/contact.schema";
import { sendContactNotification } from "@/lib/email/resend";
import { upstashRateLimitProvider } from "@/lib/security/upstash-rate-limit";
import { validateRequestSecurity } from "@/lib/security/request-security";
import { validateJsonRequest } from "@/lib/security/request-validation";
import { checkSpamSubmission } from "@/lib/security/spam-protection";
import {
  createSafeErrorResponse,
  type SafeErrorCode,
} from "@/lib/security/safe-error";

export const runtime = "nodejs";

const contactRequestSchema = contactSchema.extend({
  website: z.string().max(200).optional(),
});

const RATE_LIMIT = 5;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders?: Record<string, string>,
): Response {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

function errorResponse(code: SafeErrorCode): Response {
  const result = createSafeErrorResponse({
    code,
    message:
      code === "RATE_LIMITED"
        ? "Too many contact attempts. Please try again later."
        : "Contact service is temporarily unavailable.",
  });

  return jsonResponse(result.body, result.status);
}

function getAllowedOrigins(): string[] {
  const configured = process.env.APP_ALLOWED_ORIGINS;

  if (!configured) {
    if (process.env.NODE_ENV !== "production") {
      return [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
      ];
    }

    throw new Error("Allowed origins are not configured.");
  }

  const origins = configured
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (origins.length === 0) {
    throw new Error("Allowed origins are not configured.");
  }

  return origins;
}

function getClientIdentifier(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");

  const clientIp =
    forwardedFor?.split(",")[0]?.trim() ||
    realIp?.trim();

  if (!clientIp && process.env.NODE_ENV !== "production") {
    return "local-development";
  }

  if (!clientIp || isIP(clientIp) === 0) {
    throw new Error("Client IP is unavailable.");
  }

  const secret = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!secret) {
    throw new Error("Rate limit configuration is incomplete.");
  }

  return createHmac("sha256", secret)
    .update(clientIp)
    .digest("hex");
}

export async function POST(request: Request): Promise<Response> {
  try {
    const security = validateRequestSecurity(request, {
      allowedMethods: ["POST"],
      allowedOrigins: getAllowedOrigins(),
      requireOrigin: true,
    });

    if (!security.success) {
      return jsonResponse(
        {
          success: false,
          error: {
            code: security.error.toUpperCase(),
            message: security.message,
          },
        },
        security.status,
      );
    }

    const identifier = getClientIdentifier(request);

    let rateLimit;

    try {
      rateLimit = await upstashRateLimitProvider.check({
        identifier,
        prefix: "dpa:contact",
        limit: RATE_LIMIT,
        windowMs: RATE_LIMIT_WINDOW_MS,
      });
    } catch (error) {
      console.error(
        "Contact rate-limit check failed:",
        error instanceof Error ? error.message : "Unknown error",
      );

      return errorResponse("SERVICE_UNAVAILABLE");
    }

    if (!rateLimit.allowed) {
      const retryAfter = Math.max(
        1,
        Math.ceil((rateLimit.resetAt - Date.now()) / 1000),
      );

      return jsonResponse(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message:
              "Too many contact attempts. Please try again later.",
          },
        },
        429,
        {
          "Retry-After": String(retryAfter),
        },
      );
    }

    const validation = await validateJsonRequest(
      request,
      contactRequestSchema,
    );

    if (!validation.success) {
      return jsonResponse(
        {
          success: false,
          error: {
            code: validation.error.toUpperCase(),
            message: validation.message,
          },
        },
        validation.status,
      );
    }

    const spamCheck = checkSpamSubmission({
      honeypot: validation.data.website,
    });

    if (!spamCheck.success) {
      return jsonResponse({
        success: true,
        message: "Your message has been submitted successfully.",
      });
    }

    const contact = {
      fullName: validation.data.fullName,
      email: validation.data.email,
      phone: validation.data.phone,
      subject: validation.data.subject,
      message: validation.data.message,
    };

    await sendContactNotification(contact);

    return jsonResponse({
      success: true,
      message: "Your message has been submitted successfully.",
    });
  } catch (error) {
    console.error(
      "Contact request failed:",
      error instanceof Error ? error.message : "Unknown error",
    );

    return errorResponse("INTERNAL_ERROR");
  }
}
