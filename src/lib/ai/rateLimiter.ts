/**
 * Lightweight in-memory IP-based sliding-window rate limiter for /api/chat.
 * Default: max 15 requests per 60 seconds per client IP.
 */

interface RateLimitBucket {
  timestamps: number[];
}

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 15;
const CLEANUP_INTERVAL_MS = 120_000;

const buckets = new Map<string, RateLimitBucket>();
let lastCleanup = Date.now();

function pruneStaleBuckets(now: number) {
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;
  for (const [key, bucket] of buckets.entries()) {
    const valid = bucket.timestamps.filter((t) => now - t < WINDOW_MS);
    if (valid.length === 0) {
      buckets.delete(key);
    } else {
      bucket.timestamps = valid;
    }
  }
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "anonymous-local";
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetSeconds: number;
  headers: Record<string, string>;
}

export function checkChatRateLimit(req: Request): RateLimitResult {
  const now = Date.now();
  pruneStaleBuckets(now);

  const ip = getClientIp(req);
  const bucket = buckets.get(ip) ?? { timestamps: [] };
  const recent = bucket.timestamps.filter((t) => now - t < WINDOW_MS);

  if (recent.length >= MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    const resetMs = Math.max(1000, WINDOW_MS - (now - oldest));
    const resetSeconds = Math.ceil(resetMs / 1000);

    bucket.timestamps = recent;
    buckets.set(ip, bucket);

    return {
      allowed: false,
      limit: MAX_REQUESTS,
      remaining: 0,
      resetSeconds,
      headers: {
        "X-RateLimit-Limit": String(MAX_REQUESTS),
        "X-RateLimit-Remaining": "0",
        "X-RateLimit-Reset": String(resetSeconds),
        "Retry-After": String(resetSeconds),
      },
    };
  }

  recent.push(now);
  bucket.timestamps = recent;
  buckets.set(ip, bucket);

  const remaining = Math.max(0, MAX_REQUESTS - recent.length);
  const oldest = recent[0] ?? now;
  const resetSeconds = Math.ceil(Math.max(1000, WINDOW_MS - (now - oldest)) / 1000);

  return {
    allowed: true,
    limit: MAX_REQUESTS,
    remaining,
    resetSeconds,
    headers: {
      "X-RateLimit-Limit": String(MAX_REQUESTS),
      "X-RateLimit-Remaining": String(remaining),
      "X-RateLimit-Reset": String(resetSeconds),
    },
  };
}
