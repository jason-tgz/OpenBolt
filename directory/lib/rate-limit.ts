import { NextRequest, NextResponse } from "next/server";

interface TokenBucket {
  tokens: number;
  lastRefill: number;
}

const buckets = new Map<string, TokenBucket>();

const CLEANUP_INTERVAL_MS = 60_000;
const BUCKET_EXPIRY_MS = 300_000;
let lastCleanup = Date.now();

function cleanup() {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;
  for (const [key, bucket] of buckets) {
    if (now - bucket.lastRefill > BUCKET_EXPIRY_MS) {
      buckets.delete(key);
    }
  }
}

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

/**
 * Token-bucket rate limiter. Each IP gets `maxTokens` tokens that refill
 * at `refillRate` tokens per second. Returns null if allowed, or a 429
 * NextResponse if the limit is exceeded.
 */
export function rateLimit(
  request: NextRequest,
  {
    prefix,
    maxTokens,
    refillRate,
  }: {
    prefix: string;
    maxTokens: number;
    refillRate: number;
  }
): NextResponse | null {
  cleanup();

  const ip = getClientIp(request);
  const key = `${prefix}:${ip}`;
  const now = Date.now();

  let bucket = buckets.get(key);
  if (!bucket) {
    bucket = { tokens: maxTokens, lastRefill: now };
    buckets.set(key, bucket);
  }

  const elapsed = (now - bucket.lastRefill) / 1000;
  bucket.tokens = Math.min(maxTokens, bucket.tokens + elapsed * refillRate);
  bucket.lastRefill = now;

  if (bucket.tokens < 1) {
    const retryAfter = Math.ceil((1 - bucket.tokens) / refillRate);
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfter) },
      }
    );
  }

  bucket.tokens -= 1;
  return null;
}
