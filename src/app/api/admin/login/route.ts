
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import {
  verifyAdminCredentials,
  createAdminSession,
} from "@/lib/security/admin-auth";

import {
  ADMIN_SESSION_COOKIE,
  getAdminAllowedOrigins,
  getAdminClientIdentifier,
} from "@/lib/security/admin-request";

import { validateRequestSecurity } from "@/lib/security/request-security";
import { upstashRateLimitProvider } from "@/lib/security/upstash-rate-limit";

const loginSchema = z.object({
  password: z.string().min(1).max(256),
}).strict();

function jsonResponse(body: Record<string, unknown>, status: number) {
  const response = NextResponse.json(body, { status });
  response.headers.set("Cache-Control", "no-store, max-age=0");
  return response;
}

export async function POST(request: NextRequest) {
  try {
    const security = validateRequestSecurity(request, {
      allowedMethods: ["POST"],
      allowedOrigins: getAdminAllowedOrigins(),
      requireOrigin: true,
    });

    if (!security.success) {
      return jsonResponse({
        success: false,
        error: security.error,
        message: security.message,
      }, security.status);
    }

    const identifier = getAdminClientIdentifier(request);

    const rateLimit = await upstashRateLimitProvider.check({
      identifier,
      prefix: "dpa:admin-login",
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });

    if (!rateLimit.allowed) {
      return jsonResponse({
        success: false,
        error: "RATE_LIMITED",
        message: "Too many attempts. Please try again later.",
      }, 429);
    }

    const rawBody = await request.text();

    if (Buffer.byteLength(rawBody, "utf8") > 8 * 1024) {
      return jsonResponse({
        success: false,
        error: "INVALID_REQUEST",
        message: "Request is too large.",
      }, 413);
    }

    let body: unknown;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return jsonResponse({
        success: false,
        error: "INVALID_REQUEST",
        message: "Invalid request body.",
      }, 400);
    }

    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return jsonResponse({
        success: false,
        error: "INVALID_REQUEST",
        message: "Please enter a valid password.",
      }, 400);
    }

    const isValid = await verifyAdminCredentials(parsed.data.password);

    if (!isValid) {
      return jsonResponse({
        success: false,
        error: "UNAUTHORIZED",
        message: "Incorrect password.",
      }, 401);
    }

    const session = createAdminSession();

    const response = jsonResponse({
      success: true,
      message: "Access granted.",
    }, 200);

    response.cookies.set(ADMIN_SESSION_COOKIE, session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: session.maxAge,
    });

    return response;
  } catch (error) {
    console.error(
      "[admin-login] Error:",
      error instanceof Error ? error.message : "Unknown error",
    );

    return jsonResponse({
      success: false,
      error: "SERVICE_UNAVAILABLE",
      message: "Admin service is temporarily unavailable.",
    }, 503);
  }
}
