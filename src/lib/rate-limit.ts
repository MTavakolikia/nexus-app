// Small in-memory fixed-window limiter for authentication endpoints.
// This is per-process and intended for the demo/single-node deployment; a
// production cluster should swap the store for Redis without changing callers.
type Bucket = { count: number; resetAt: number }

const buckets = new Map<string, Bucket>()

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  retryAfterSec: number
}

export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now()
  const existing = buckets.get(key)
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    sweep(now)
    return { allowed: true, remaining: limit - 1, retryAfterSec: 0 }
  }
  existing.count += 1
  if (existing.count > limit) {
    return { allowed: false, remaining: 0, retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)) }
  }
  return { allowed: true, remaining: limit - existing.count, retryAfterSec: 0 }
}

function sweep(now: number) {
  if (buckets.size < 5_000) return
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key)
  }
}
