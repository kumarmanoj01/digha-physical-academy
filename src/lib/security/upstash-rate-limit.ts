
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

import type {
  RateLimitInput,
  RateLimitProvider,
  RateLimitResult,
} from "./rate-limit";

function createRedisClient(): Redis {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    throw new Error("Redis configuration is incomplete.");
  }

  return new Redis({ url, token });
}

export const upstashRateLimitProvider: RateLimitProvider = {
  async check(
    input: RateLimitInput,
  ): Promise<RateLimitResult> {
    if (
      typeof input.identifier !== "string" ||
      input.identifier.trim() === "" ||
      typeof input.prefix !== "string" ||
      input.prefix.trim() === "" ||
      !Number.isSafeInteger(input.limit) ||
      input.limit <= 0 ||
      !Number.isSafeInteger(input.windowMs) ||
      input.windowMs <= 0
    ) {
      throw new Error("Invalid rate limit configuration.");
    }

    const redis = createRedisClient();

    const windowDuration =
      `${input.windowMs} ms` as `${number} ms`;

    const limiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(
        input.limit,
        windowDuration,
      ),
      prefix: input.prefix,
    });

    const result = await limiter.limit(input.identifier);

    return {
      allowed: result.success,
      limit: result.limit,
      remaining: result.remaining,
      resetAt: result.reset,
    };
  },
};
