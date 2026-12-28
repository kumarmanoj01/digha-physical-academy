
export type SpamCheckInput = {
  honeypot?: unknown;
};

export type SpamCheckResult =
  | {
      success: true;
    }
  | {
      success: false;
      reason: "honeypot_triggered" | "invalid_honeypot";
    };

/**
 * Performs a basic honeypot spam check.
 *
 * This is not a replacement for rate limiting
 * or a trusted anti-bot verification provider.
 */
export function checkSpamSubmission(
  input: SpamCheckInput,
): SpamCheckResult {
  const honeypot = input.honeypot;

  if (honeypot === undefined) {
    return { success: true };
  }

  if (typeof honeypot !== "string") {
    return {
      success: false,
      reason: "invalid_honeypot",
    };
  }

  if (honeypot.trim().length > 0) {
    return {
      success: false,
      reason: "honeypot_triggered",
    };
  }

  return { success: true };
}
