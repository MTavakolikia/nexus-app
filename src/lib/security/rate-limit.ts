// Distributed, policy-based rate limiting.
//
// Production uses Redis (atomic Lua counters + progressive blocks). Memory is a
// development fallback only. When a sensitive policy cannot reach Redis it fails
// closed instead of silently disabling protection; every degradation is logged.
//
// Callers should prefer `enforcePolicy()` so identifiers and thresholds stay in
// one auditable registry. `rateLimit()` exists for ad-hoc/legacy call sites.

import { securityConfig } from './config'
import { hashIdentifier } from './ip'
import { trySecurityLog } from './log'

export interface RateLimitDecision {
  allowed: boolean
  limit: number
  remaining: number
  /** Epoch milliseconds at which the current window/block ends. */
  resetAt: number
  retryAfterSec: number
  store: 'redis' | 'memory' | 'unavailable'
  degraded: boolean
  policy: string
  bucket: string
  reason?: 'limit' | 'store-unavailable'
}

export interface RateLimitBucket {
  id: string
  dimension: 'ip' | 'user' | 'session' | 'account' | 'endpoint'
  limit: number
  windowMs: number
  /** Minimum block applied when the limit is crossed. */
  blockMs?: number
  /** Cap for exponential back-off. */
  maxBlockMs?: number
  /** Deny requests when the shared store is unavailable. */
  failClosed?: boolean
}

export interface RateLimitPolicy {
  buckets: readonly RateLimitBucket[]
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE

function bucket(
  id: string,
  dimension: RateLimitBucket['dimension'],
  limit: number,
  windowMs: number,
  extra: Partial<Pick<RateLimitBucket, 'blockMs' | 'maxBlockMs' | 'failClosed'>> = {},
): RateLimitBucket {
  return { id, dimension, limit, windowMs, ...extra }
}

/**
 * Endpoint-specific policies. The same endpoint can have several dimensions
 * (for example login has both an IP and an account bucket).
 */
export const RATE_LIMIT_POLICIES = {
  'auth.login.ip': {
    buckets: [bucket('ip', 'ip', 40, 15 * MINUTE, { blockMs: 60_000, maxBlockMs: 15 * MINUTE, failClosed: true })],
  },
  'auth.login.account': {
    buckets: [bucket('account', 'account', 10, 15 * MINUTE, { blockMs: 2 * MINUTE, maxBlockMs: 30 * MINUTE, failClosed: true })],
  },
  'auth.signup.ip': {
    buckets: [bucket('ip', 'ip', 8, HOUR, { blockMs: 5 * MINUTE, maxBlockMs: HOUR, failClosed: true })],
  },
  'auth.forgot.ip': {
    buckets: [bucket('ip', 'ip', 10, 15 * MINUTE, { blockMs: 2 * MINUTE, maxBlockMs: 30 * MINUTE, failClosed: true })],
  },
  'auth.forgot.account': {
    buckets: [bucket('account', 'account', 4, 15 * MINUTE, { blockMs: 5 * MINUTE, maxBlockMs: HOUR, failClosed: true })],
  },
  'auth.reset.ip': {
    buckets: [bucket('ip', 'ip', 12, HOUR, { blockMs: 5 * MINUTE, maxBlockMs: HOUR, failClosed: true })],
  },
  'auth.verify.ip': {
    buckets: [bucket('ip', 'ip', 20, HOUR, { blockMs: 2 * MINUTE, maxBlockMs: 30 * MINUTE, failClosed: true })],
  },
  'auth.resend-verification.user': {
    buckets: [bucket('user', 'user', 3, HOUR, { blockMs: 10 * MINUTE, maxBlockMs: HOUR, failClosed: true })],
  },
  'auth.change-password.user': {
    buckets: [bucket('user', 'user', 6, HOUR, { blockMs: 10 * MINUTE, maxBlockMs: HOUR, failClosed: true })],
  },
  'auth.profile.user': {
    buckets: [bucket('user', 'user', 30, HOUR, { failClosed: false })],
  },
  'auth.sessions.user': {
    buckets: [bucket('user', 'user', 60, HOUR, { failClosed: false })],
  },
  'contact.ip': {
    buckets: [bucket('ip', 'ip', 5, HOUR, { blockMs: 10 * MINUTE, maxBlockMs: HOUR, failClosed: true })],
  },
  'ai.chat.user': {
    buckets: [
      bucket('user', 'user', 20, 5 * MINUTE, { blockMs: 30_000, maxBlockMs: 5 * MINUTE, failClosed: true }),
      bucket('ip', 'ip', 40, 5 * MINUTE, { blockMs: 30_000, maxBlockMs: 5 * MINUTE, failClosed: true }),
    ],
  },
  'deployments.create.user': {
    buckets: [bucket('user', 'user', 10, HOUR, { failClosed: true })],
  },
  'deployments.stream.user': {
    buckets: [bucket('user', 'user', 30, 5 * MINUTE, { failClosed: false })],
  },
  'incidents.create.user': {
    buckets: [bucket('user', 'user', 10, HOUR, { failClosed: true })],
  },
  'incidents.write.user': {
    buckets: [bucket('user', 'user', 60, HOUR, { failClosed: false })],
  },
  'flags.write.user': {
    buckets: [bucket('user', 'user', 60, HOUR, { failClosed: false })],
  },
  'api.read.user': {
    buckets: [bucket('user', 'user', 240, MINUTE, { failClosed: false })],
  },
  'api.read.ip': {
    buckets: [bucket('ip', 'ip', 600, MINUTE, { failClosed: false })],
  },
} as const satisfies Record<string, RateLimitPolicy>

export type RateLimitPolicyName = keyof typeof RATE_LIMIT_POLICIES

export type RateLimitDimensions = Partial<Record<RateLimitBucket['dimension'], string | undefined>>

interface StoreResult {
  count: number
  resetInMs: number
  blocked: boolean
}

interface CounterStore {
  readonly name: 'redis' | 'memory'
  increment(key: string, bucketDef: RateLimitBucket): Promise<StoreResult>
}

// ── Memory store (development / explicit single-node opt-in) ────────────────

interface MemoryCounter {
  count: number
  resetAt: number
}

interface MemoryBlock {
  until: number
  strikes: number
  strikesUntil: number
}

const memoryCounters = new Map<string, MemoryCounter>()
const memoryBlocks = new Map<string, MemoryBlock>()
const MEMORY_SWEEP_THRESHOLD = 10_000

function sweepMemory(now: number): void {
  if (memoryCounters.size < MEMORY_SWEEP_THRESHOLD) return
  for (const [key, value] of memoryCounters) {
    if (value.resetAt <= now) memoryCounters.delete(key)
  }
  for (const [key, value] of memoryBlocks) {
    if (value.until <= now && value.strikesUntil <= now) memoryBlocks.delete(key)
  }
}

const memoryStore: CounterStore = {
  name: 'memory',
  async increment(key, bucketDef) {
    const now = Date.now()
    sweepMemory(now)

    const existingBlock = memoryBlocks.get(key)
    if (existingBlock && existingBlock.until > now) {
      return { count: bucketDef.limit + 1, resetInMs: existingBlock.until - now, blocked: true }
    }

    const windowMs = bucketDef.windowMs
    const baseBlock = bucketDef.blockMs ?? Math.min(windowMs, MINUTE)
    const maxBlock = bucketDef.maxBlockMs ?? Math.max(baseBlock, windowMs)

    let counter = memoryCounters.get(key)
    if (!counter || counter.resetAt <= now) {
      counter = { count: 0, resetAt: now + windowMs }
      memoryCounters.set(key, counter)
    }
    counter.count += 1

    if (counter.count > bucketDef.limit) {
      const priorStrikes =
        existingBlock && existingBlock.strikesUntil > now ? existingBlock.strikes : 0
      const strikes = priorStrikes + 1
      const factor = 2 ** Math.min(strikes - 1, 6)
      const blockMs = Math.max(Math.min(baseBlock * factor, maxBlock), counter.resetAt - now)
      const until = now + blockMs
      memoryBlocks.set(key, { until, strikes, strikesUntil: until + 6 * HOUR })
      return { count: counter.count, resetInMs: blockMs, blocked: true }
    }

    return { count: counter.count, resetInMs: counter.resetAt - now, blocked: false }
  },
}

// ── Redis store ─────────────────────────────────────────────────────────────

const COUNTER_SCRIPT = `
local counterKey = KEYS[1]
local blockKey = KEYS[2]
local window = tonumber(ARGV[1])
local limit = tonumber(ARGV[2])
local baseBlock = tonumber(ARGV[3])
local maxBlock = tonumber(ARGV[4])

local blockTtl = redis.call('PTTL', blockKey)
if blockTtl and blockTtl > 0 then
  return { limit + 1, blockTtl, 1 }
end

local count = redis.call('INCR', counterKey)
if count == 1 or redis.call('PTTL', counterKey) < 0 then
  redis.call('PEXPIRE', counterKey, window)
end
local ttl = redis.call('PTTL', counterKey)

if count > limit then
  local strikesKey = blockKey .. ':strikes'
  local strikes = redis.call('INCR', strikesKey)
  if strikes == 1 then
    redis.call('PEXPIRE', strikesKey, 21600000)
  end
  local factor = 1
  if strikes > 1 then
    factor = 2 ^ math.min(strikes - 1, 6)
  end
  local block = baseBlock * factor
  if block > maxBlock then block = maxBlock end
  if block < ttl then block = ttl end
  redis.call('SET', blockKey, '1', 'PX', block)
  return { count, block, 1 }
end

return { count, ttl, 0 }
`

type RedisClient = import('ioredis').Redis

let redisClient: RedisClient | null = null
let redisConnecting: Promise<RedisClient | null> | null = null
let redisDownUntil = 0
let lastRedisErrorAt = 0

function noteRedisFailure(reason: string): void {
  redisDownUntil = Date.now() + 5_000
  const now = Date.now()
  if (now - lastRedisErrorAt > 30_000) {
    lastRedisErrorAt = now
    trySecurityLog({
      event: 'rate_limit.redis_unavailable',
      level: 'error',
      outcome: 'degraded',
      reason,
    })
  }
  try {
    if (redisClient && redisClient.status !== 'end') redisClient.disconnect()
  } catch {
    // ignore disconnect races
  }
  redisClient = null
  redisConnecting = null
}

async function getRedis(): Promise<RedisClient | null> {
  const url = securityConfig.rateLimit.redisUrl
  if (!url) return null
  if (redisClient && redisClient.status === 'ready') return redisClient
  if (Date.now() < redisDownUntil) return null
  if (redisConnecting) return redisConnecting

  redisConnecting = (async () => {
    try {
      const { default: Redis } = await import('ioredis')
      const client = new Redis(url, {
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false,
        connectTimeout: securityConfig.rateLimit.connectTimeoutMs,
        commandTimeout: securityConfig.rateLimit.commandTimeoutMs,
        retryStrategy: (times) => Math.min(times * 200, 2_000),
      })
      client.on('error', (error: Error) => noteRedisFailure(error.message))
      client.on('ready', () => {
        trySecurityLog({ event: 'rate_limit.redis_ready', level: 'info', outcome: 'allowed' })
      })
      await client.connect()
      redisClient = client
      return client
    } catch (error) {
      noteRedisFailure(error instanceof Error ? error.message : 'connect failed')
      return null
    } finally {
      redisConnecting = null
    }
  })()

  return redisConnecting
}

const redisStore: CounterStore = {
  name: 'redis',
  async increment(key, bucketDef) {
    const client = await getRedis()
    if (!client) throw new Error('redis unavailable')
    const baseBlock = bucketDef.blockMs ?? Math.min(bucketDef.windowMs, MINUTE)
    const maxBlock = bucketDef.maxBlockMs ?? Math.max(baseBlock, bucketDef.windowMs)
    const raw = await client.eval(
      COUNTER_SCRIPT,
      2,
      key,
      `${key}:block`,
      String(bucketDef.windowMs),
      String(bucketDef.limit),
      String(baseBlock),
      String(maxBlock),
    )
    if (!Array.isArray(raw) || raw.length < 3) throw new Error('unexpected redis reply')
    const [count, ttl, blocked] = raw as [unknown, unknown, unknown]
    const resetInMs = Math.max(0, Number(ttl) || 0)
    return {
      count: Number(count) || 0,
      resetInMs,
      blocked: Number(blocked) === 1,
    }
  },
}

// ── Decision logic ──────────────────────────────────────────────────────────

function denyUnavailable(policy: string, bucketDef: RateLimitBucket): RateLimitDecision {
  return {
    allowed: false,
    limit: bucketDef.limit,
    remaining: 0,
    resetAt: Date.now() + 30_000,
    retryAfterSec: 30,
    store: 'unavailable',
    degraded: true,
    policy,
    bucket: bucketDef.id,
    reason: 'store-unavailable',
  }
}

function toDecision(
  policy: string,
  bucketDef: RateLimitBucket,
  result: StoreResult,
  store: CounterStore,
  degraded: boolean,
): RateLimitDecision {
  const allowed = !result.blocked && result.count <= bucketDef.limit
  const retryAfterSec = allowed ? 0 : Math.max(1, Math.ceil(result.resetInMs / 1000))
  return {
    allowed,
    limit: bucketDef.limit,
    remaining: Math.max(0, bucketDef.limit - result.count),
    resetAt: Date.now() + Math.max(0, result.resetInMs),
    retryAfterSec,
    store: store.name,
    degraded,
    policy,
    bucket: bucketDef.id,
    ...(allowed ? {} : { reason: 'limit' as const }),
  }
}

async function checkBucket(
  policyName: string,
  bucketDef: RateLimitBucket,
  dimensionValue: string,
): Promise<RateLimitDecision> {
  const hashed = await hashIdentifier(`${bucketDef.dimension}:${dimensionValue}`)
  const key = `${securityConfig.rateLimit.keyPrefix}${policyName}:${bucketDef.id}:${hashed.slice(0, 40)}`
  const failClosed = bucketDef.failClosed ?? securityConfig.rateLimit.failClosedByDefault
  const redisConfigured = Boolean(securityConfig.rateLimit.redisUrl)

  if (redisConfigured) {
    try {
      const result = await redisStore.increment(key, bucketDef)
      return toDecision(policyName, bucketDef, result, redisStore, false)
    } catch (error) {
      noteRedisFailure(error instanceof Error ? error.message : 'command failed')
      trySecurityLog({
        event: 'rate_limit.store_error',
        level: 'error',
        policy: policyName,
        bucket: bucketDef.id,
        outcome: 'degraded',
        reason: 'redis command failed',
      })
      // Redis is configured but unreachable: sensitive endpoints fail closed.
      if (failClosed) return denyUnavailable(policyName, bucketDef)
    }
  } else if (securityConfig.isProduction && !securityConfig.rateLimit.allowMemoryFallback && failClosed) {
    trySecurityLog({
      event: 'rate_limit.missing_store',
      level: 'error',
      policy: policyName,
      bucket: bucketDef.id,
      outcome: 'denied',
      reason: 'REDIS_URL not configured in production',
    })
    return denyUnavailable(policyName, bucketDef)
  }

  try {
    const result = await memoryStore.increment(key, bucketDef)
    const degraded = securityConfig.isProduction || redisConfigured
    if (degraded) {
      trySecurityLog({
        event: 'rate_limit.memory_fallback',
        level: 'warn',
        policy: policyName,
        bucket: bucketDef.id,
        outcome: 'degraded',
        reason: redisConfigured ? 'redis unavailable' : 'no redis configured',
      })
    }
    return toDecision(policyName, bucketDef, result, memoryStore, degraded)
  } catch (error) {
    // Last resort: a broken limiter must not take down the app unless the
    // policy is sensitive, in which case we fail closed.
    trySecurityLog({
      event: 'rate_limit.memory_error',
      level: 'error',
      policy: policyName,
      bucket: bucketDef.id,
      outcome: 'error',
      reason: error instanceof Error ? error.message : 'unknown',
    })
    if (failClosed) return denyUnavailable(policyName, bucketDef)
    return {
      allowed: true,
      limit: bucketDef.limit,
      remaining: bucketDef.limit,
      resetAt: Date.now() + bucketDef.windowMs,
      retryAfterSec: 0,
      store: 'unavailable',
      degraded: true,
      policy: policyName,
      bucket: bucketDef.id,
    }
  }
}

function combineDecisions(decisions: RateLimitDecision[]): RateLimitDecision {
  if (decisions.length === 0) {
    return {
      allowed: true,
      limit: 0,
      remaining: 0,
      resetAt: Date.now(),
      retryAfterSec: 0,
      store: 'memory',
      degraded: false,
      policy: 'noop',
      bucket: 'noop',
    }
  }

  const denied = decisions.filter((decision) => !decision.allowed)
  const store = decisions.some((decision) => decision.store === 'unavailable')
    ? 'unavailable'
    : decisions.some((decision) => decision.store === 'memory')
      ? 'memory'
      : 'redis'

  if (denied.length) {
    const worst = denied.reduce((a, b) => (b.retryAfterSec > a.retryAfterSec ? b : a))
    return { ...worst, store, degraded: decisions.some((decision) => decision.degraded) }
  }

  const tightest = decisions.reduce((a, b) => (b.remaining < a.remaining ? b : a))
  return {
    ...tightest,
    allowed: true,
    store,
    degraded: decisions.some((decision) => decision.degraded),
    reason: undefined,
  }
}

/** Evaluates every bucket of a named policy in parallel. */
export async function enforcePolicy(
  policyName: RateLimitPolicyName,
  dimensions: RateLimitDimensions,
): Promise<RateLimitDecision> {
  const policy = RATE_LIMIT_POLICIES[policyName]
  if (!policy) throw new Error(`Unknown rate-limit policy: ${policyName}`)

  const decisions = await Promise.all(
    policy.buckets.map(async (bucketDef) => {
      const value = dimensions[bucketDef.dimension]
      if (!value) {
        // A missing identifier must never disable a bucket: use a shared key.
        return checkBucket(policyName, bucketDef, 'anonymous')
      }
      return checkBucket(policyName, bucketDef, value)
    }),
  )

  return combineDecisions(decisions)
}

/**
 * Ad-hoc limiter retained for callers that do not need a named policy.
 * New code should use `enforcePolicy`.
 */
export async function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
  options: { failClosed?: boolean } = {},
): Promise<RateLimitDecision> {
  return checkBucket(
    'ad-hoc',
    {
      id: 'custom',
      dimension: 'endpoint',
      limit,
      windowMs,
      failClosed: options.failClosed ?? securityConfig.rateLimit.failClosedByDefault,
    },
    key,
  )
}

export interface RateLimitHeaders {
  [header: string]: string
}

export function rateLimitHeaders(decision: RateLimitDecision): RateLimitHeaders {
  const resetSeconds = Math.max(0, Math.ceil((decision.resetAt - Date.now()) / 1000))
  return {
    'Retry-After': String(decision.retryAfterSec),
    'RateLimit-Limit': String(decision.limit),
    'RateLimit-Remaining': String(decision.remaining),
    'RateLimit-Reset': String(resetSeconds),
    'RateLimit-Policy': decision.policy,
    'X-RateLimit-Limit': String(decision.limit),
    'X-RateLimit-Remaining': String(decision.remaining),
    'X-RateLimit-Reset': String(resetSeconds),
    'X-RateLimit-Store': decision.store,
    ...(decision.degraded ? { 'X-RateLimit-Degraded': '1' } : {}),
    'Cache-Control': 'no-store',
  }
}

/** Standard 429 (or 503 on store outage) response with metadata headers. */
export function rateLimitResponse(
  decision: RateLimitDecision,
  message = 'Too many requests. Try again later.',
): Response {
  const unavailable = decision.reason === 'store-unavailable'
  const body = JSON.stringify({
    error: unavailable
      ? 'Request protection is temporarily unavailable. Try again shortly.'
      : message,
    retryAfter: decision.retryAfterSec,
  })
  return new Response(body, {
    status: unavailable ? 503 : 429,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      ...rateLimitHeaders(decision),
    },
  })
}

/** Utility for tests and diagnostics. */
export function resetMemoryRateLimits(): void {
  memoryCounters.clear()
  memoryBlocks.clear()
}
