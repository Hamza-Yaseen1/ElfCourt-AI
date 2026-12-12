type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

export type RateLimitResult =
  | { ok: true; remaining: number; resetAt: number }
  | { ok: false; retryAfterSeconds: number; resetAt: number };

/**
 * Simple fixed-window limiter (in-memory, per server instance).
 * Good for local/dev and basic abuse protection; on serverless (Vercel) each
 * instance has its own memory so limits are not globally consistent. For
 * stronger guarantees use a shared store (Redis/Upstash) in a later step.
 */
export function checkRateLimit(args: {
  key: string;
  limit: number;
  windowMs: number;
  now?: number;
}): RateLimitResult {
  const now = args.now ?? Date.now();
  const existing = buckets.get(args.key);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + args.windowMs;
    buckets.set(args.key, { count: 1, resetAt });
    return { ok: true, remaining: args.limit - 1, resetAt };
  }

  if (existing.count >= args.limit) {
    const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { ok: false, retryAfterSeconds, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return { ok: true, remaining: args.limit - existing.count, resetAt: existing.resetAt };
}

export function getClientIp(request: Request): string {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real;
  return "unknown";
}
