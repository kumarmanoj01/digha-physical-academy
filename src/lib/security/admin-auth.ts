
import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";

const SESSION_DURATION_SECONDS = 8 * 60 * 60;

type AdminSession = {
  expiresAt: number;
};

function getAdminConfig() {
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!password || !secret || secret.length < 32) {
    throw new Error("Admin authentication configuration is incomplete.");
  }

  return { password, secret };
}

export async function verifyAdminCredentials(
  password: string,
): Promise<boolean> {
  const config = getAdminConfig();

  if (!password) return false;

  const expected = Buffer.from(config.password, "utf8");
  const supplied = Buffer.from(password, "utf8");

  return (
    expected.length === supplied.length &&
    timingSafeEqual(expected, supplied)
  );
}

function signPayload(payload: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
}

export function createAdminSession(): {
  token: string;
  maxAge: number;
} {
  const config = getAdminConfig();

  const session: AdminSession = {
    expiresAt:
      Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS,
  };

  const payload = Buffer.from(
    JSON.stringify(session),
  ).toString("base64url");

  const signature = signPayload(payload, config.secret);

  return {
    token: `${payload}.${signature}`,
    maxAge: SESSION_DURATION_SECONDS,
  };
}

export function verifyAdminSession(token?: string): boolean {
  if (!token) return false;

  try {
    const config = getAdminConfig();
    const parts = token.split(".");

    if (parts.length !== 2) return false;

    const [payload, signature] = parts;

    const expectedSignature = signPayload(payload, config.secret);

    const supplied = Buffer.from(signature, "base64url");
    const expected = Buffer.from(expectedSignature, "base64url");

    if (
      supplied.length !== expected.length ||
      !timingSafeEqual(supplied, expected)
    ) {
      return false;
    }

    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as AdminSession;

    return (
      Number.isSafeInteger(session.expiresAt) &&
      session.expiresAt > Math.floor(Date.now() / 1000)
    );
  } catch {
    return false;
  }
}
