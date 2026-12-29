
import { NextRequest, NextResponse } from "next/server";

import {
  ADMIN_SESSION_COOKIE,
  getAdminAllowedOrigins,
} from "@/lib/security/admin-request";

import { validateRequestSecurity } from "@/lib/security/request-security";

export async function POST(request: NextRequest) {
  try {
    const security = validateRequestSecurity(request, {
      allowedMethods: ["POST"],
      allowedOrigins: getAdminAllowedOrigins(),
      requireOrigin: true,
    });

    if (!security.success) {
      return NextResponse.json(
        {
          success: false,
          error: security.error,
          message: security.message,
        },
        {
          status: security.status,
          headers: { "Cache-Control": "no-store" },
        },
      );
    }

    const response = NextResponse.json(
      {
        success: true,
        message: "Logout successful.",
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      },
    );

    response.cookies.set(ADMIN_SESSION_COOKIE, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "SERVICE_UNAVAILABLE",
        message: "Logout service is temporarily unavailable.",
      },
      {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
