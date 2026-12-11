import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

/** 5 submissions per IP per 10 minutes, per form. */
export const RATE_LIMIT = { max: 5, windowMs: 10 * 60 * 1000 } as const;

export type RateLimiter = (key: string) => Promise<{ success: boolean }>;

/**
 * In-memory sliding window. Fine for local dev and a single server; on
 * serverless each instance has its own memory, so production should use Upstash.
 */
export function memoryRateLimiter(
  max: number = RATE_LIMIT.max,
  windowMs: number = RATE_LIMIT.windowMs,
  now: () => number = Date.now,
): RateLimiter {
  const hits = new Map<string, number[]>();
  return async (key) => {
    const t = now();
    const recent = (hits.get(key) ?? []).filter((h) => t - h < windowMs);
    if (recent.length >= max) {
      hits.set(key, recent);
      return { success: false };
    }
    recent.push(t);
    hits.set(key, recent);
    return { success: true };
  };
}

const globalForLimiter = globalThis as unknown as { formRateLimiter?: RateLimiter };

/** Upstash Redis when UPSTASH_REDIS_REST_URL/TOKEN are set, otherwise the in-memory fallback. */
export function getRateLimiter(): RateLimiter {
  if (globalForLimiter.formRateLimiter) return globalForLimiter.formRateLimiter;
  let limiter: RateLimiter;
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    const upstash = new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(RATE_LIMIT.max, "10 m"),
      prefix: "bluedge:forms",
    });
    limiter = async (key) => {
      const { success } = await upstash.limit(key);
      return { success };
    };
  } else {
    if (process.env.NODE_ENV === "production") {
      console.warn("[rate-limit] Upstash is not configured; using per-instance memory.");
    }
    limiter = memoryRateLimiter();
  }
  globalForLimiter.formRateLimiter = limiter;
  return limiter;
}

/** Chat assistant: 20 messages per IP per hour. */
export const CHAT_RATE_LIMIT = { max: 20, windowMs: 60 * 60 * 1000 } as const;

const globalForChat = globalThis as unknown as { chatRateLimiter?: RateLimiter };

/**
 * Upstash Redis (or Vercel's KV integration, which sets KV_REST_API_*) when
 * configured, otherwise the in-memory fallback.
 */
export function getChatRateLimiter(): RateLimiter {
  if (globalForChat.chatRateLimiter) return globalForChat.chatRateLimiter;
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  let limiter: RateLimiter;
  if (url && token) {
    const upstash = new Ratelimit({
      redis: new Redis({ url, token }),
      limiter: Ratelimit.slidingWindow(CHAT_RATE_LIMIT.max, "1 h"),
      prefix: "bluedge:chat",
    });
    limiter = async (key) => ({ success: (await upstash.limit(key)).success });
  } else {
    limiter = memoryRateLimiter(CHAT_RATE_LIMIT.max, CHAT_RATE_LIMIT.windowMs);
  }
  globalForChat.chatRateLimiter = limiter;
  return limiter;
}
