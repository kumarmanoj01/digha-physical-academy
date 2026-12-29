
import { createHmac } from "node:crypto";

export const ADMIN_SESSION_COOKIE = "dpa_admin_session";

export function getAdminAllowedOrigins(): string[] {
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

export function getAdminClientIdentifier(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const ip = forwardedFor?.split(",")[0]?.trim() || realIp?.trim();

  if (!ip) {
    if (process.env.NODE_ENV !== "production") {
      return "local-development";
    }

    throw new Error("Client identifier is unavailable.");
  }

  const key = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!key) {
    throw new Error("Rate-limit configuration is incomplete.");
  }

  return createHmac("sha256", key).update(ip).digest("hex");
}
