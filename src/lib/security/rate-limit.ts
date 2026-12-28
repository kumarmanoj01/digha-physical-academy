export type RateLimitInput = {
  /** Stable identifier, such as a hashed client IP or user ID. */
  identifier: string;

  /** Unique namespace for this rate-limit bucket. */
  prefix: string;

  /** Maximum number of allowed requests in the time window. */
  limit: number;

  /** Rate-limit window duration in milliseconds. */
  windowMs: number;
};

export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
};

/**
 * Provider-independent rate limiting interface.
 *
 * Implementations must:
 * - Validate all input values.
 * - Use shared external storage in production.
 * - Return a consistent result.
 * - Reject the promise if the provider encounters an error.
 *
 * Never use an in-memory Map as production rate limiting.
 */
export interface RateLimitProvider {
  check(input: RateLimitInput): Promise<RateLimitResult>;
}