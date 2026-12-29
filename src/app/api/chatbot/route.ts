
import { createHmac } from "node:crypto";
import { isIP } from "node:net";

import { chatbotSchema } from "@/lib/validation/chatbot.schema";
import { upstashRateLimitProvider } from "@/lib/security/upstash-rate-limit";
import { validateRequestSecurity } from "@/lib/security/request-security";
import { validateJsonRequest } from "@/lib/security/request-validation";
import {
  createSafeErrorResponse,
  type SafeErrorCode,
} from "@/lib/security/safe-error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RATE_LIMIT = 20;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_BODY_BYTES = 4 * 1024;
const UPSTREAM_TIMEOUT_MS = 15000;

type ChatbotResponse = {
  success: true;
  message: string;
  answer: string;
  language: "hi" | "en";
  status: string;
  sources: string[];
  llm: string;
};

function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders?: Record<string, string>,
): Response {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders,
    },
  });
}

function errorResponse(code: SafeErrorCode): Response {
  const messages: Record<SafeErrorCode, string> = {
    INVALID_REQUEST: "Please check your message and try again.",
    UNAUTHORIZED: "Request is not authorized.",
    FORBIDDEN: "Request is not allowed.",
    NOT_FOUND: "Chat service was not found.",
    RATE_LIMITED: "Too many messages. Please try again later.",
    INTERNAL_ERROR: "An unexpected error occurred.",
    SERVICE_UNAVAILABLE: "Chat service is temporarily unavailable. Please try again later.",
  };

  const result = createSafeErrorResponse({
    code,
    message: messages[code],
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

function getAiServiceUrl(): URL {
  const configured = process.env.DPA_AI_SERVICE_URL;

  if (!configured) {
    throw new Error("AI service URL is not configured.");
  }

  const url = new URL(configured);

  if (
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error("Invalid AI service URL.");
  }

  if (process.env.NODE_ENV === "production") {
    if (url.protocol !== "https:") {
      throw new Error("Production AI service must use HTTPS.");
    }
  } else if (
    url.protocol !== "https:" &&
    !(
      url.protocol === "http:" &&
      ["localhost", "127.0.0.1"].includes(url.hostname)
    )
  ) {
    throw new Error("Invalid development AI service URL.");
  }

  return url;
}

function validateUpstreamResponse(
  data: unknown,
): data is ChatbotResponse {
  if (!data || typeof data !== "object") {
    return false;
  }

  const value = data as Record<string, unknown>;

  return (
    value.success === true &&
    typeof value.message === "string" &&
    typeof value.answer === "string" &&
    value.answer.length > 0 &&
    value.answer.length <= 12000 &&
    (value.language === "hi" || value.language === "en") &&
    typeof value.status === "string" &&
    Array.isArray(value.sources) &&
    value.sources.length <= 10 &&
    value.sources.every(
      (source) =>
        typeof source === "string" &&
        source.length <= 200,
    ) &&
    typeof value.llm === "string"
  );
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
        prefix: "dpa:chatbot",
        limit: RATE_LIMIT,
        windowMs: RATE_LIMIT_WINDOW_MS,
      });
    } catch (error) {
      console.error(
        "Chatbot rate-limit check failed:",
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
            message: "Too many messages. Please try again later.",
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
      chatbotSchema,
      MAX_BODY_BYTES,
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

    const serviceUrl = getAiServiceUrl();
    serviceUrl.pathname = "/chat";

    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      UPSTREAM_TIMEOUT_MS,
    );

    try {
      const upstreamResponse = await fetch(serviceUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(validation.data),
        cache: "no-store",
        signal: controller.signal,
      });

      if (!upstreamResponse.ok) {
        console.error(
          "AI service returned HTTP status:",
          upstreamResponse.status,
        );

        return errorResponse("SERVICE_UNAVAILABLE");
      }

      let upstreamData: unknown;

      try {
        upstreamData = await upstreamResponse.json();
      } catch {
        return errorResponse("SERVICE_UNAVAILABLE");
      }

      if (!validateUpstreamResponse(upstreamData)) {
        console.error("AI service returned an invalid response.");
        return errorResponse("SERVICE_UNAVAILABLE");
      }

      return jsonResponse(upstreamData);
    } finally {
      clearTimeout(timeout);
    }
  } catch (error) {
    console.error(
      "Chatbot request failed:",
      error instanceof Error ? error.message : "Unknown error",
    );

    return errorResponse("INTERNAL_ERROR");
  }
}
