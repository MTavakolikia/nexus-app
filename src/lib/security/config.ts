// Central security configuration.
//
// Every value can be overridden from the environment so the same image can run
// in development, staging and production without code changes. Defaults are
// deliberately conservative: unknown proxies are not trusted and production
// rate limiting fails closed when the shared store is unavailable.

function bool(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) return fallback
  const normalised = value.trim().toLowerCase()
  if (['1', 'true', 'yes', 'on'].includes(normalised)) return true
  if (['0', 'false', 'no', 'off'].includes(normalised)) return false
  return fallback
}

function int(value: string | undefined, fallback: number): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback
}

function list(value: string | undefined, fallback: readonly string[]): string[] {
  if (!value) return [...fallback]
  const items = value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
  return items.length ? items : [...fallback]
}

const isProduction = process.env.NODE_ENV === 'production'

/**
 * Proxies whose forwarding headers we accept. The defaults cover loopback and
 * RFC1918 ranges, which is where a reverse proxy (Caddy, Nginx, an ALB or a
 * sidecar) normally lives. Anything outside this list is treated as an
 * untrusted client, so a spoofed `X-Forwarded-For` cannot rotate identifiers.
 */
const DEFAULT_TRUSTED_PROXY_CIDRS = [
  '127.0.0.0/8',
  '::1/128',
  '10.0.0.0/8',
  '172.16.0.0/12',
  '192.168.0.0/16',
] as const

export const securityConfig = {
  isProduction,
  /** When false, forwarding headers are ignored entirely. */
  trustProxy: bool(process.env.TRUST_PROXY, true),
  trustedProxyCidrs: list(process.env.TRUSTED_PROXY_CIDRS, DEFAULT_TRUSTED_PROXY_CIDRS),

  /** Public origins that may call state-changing endpoints. */
  allowedOrigins: list(process.env.ALLOWED_ORIGINS, []),

  rateLimit: {
    redisUrl: process.env.REDIS_URL?.trim() || null,
    keyPrefix: process.env.RATE_LIMIT_KEY_PREFIX?.trim() || 'nexus:rl:',
    /**
     * Memory fallback is always allowed in development. In production it must
     * be opted into explicitly (single-node deployments only) and it is still
     * reported as degraded for fail-closed endpoints.
     */
    allowMemoryFallback: bool(process.env.RATE_LIMIT_ALLOW_MEMORY_FALLBACK, !isProduction),
    /** Default fail-closed behaviour for sensitive policies when Redis is down. */
    failClosedByDefault: bool(process.env.RATE_LIMIT_FAIL_CLOSED, isProduction),
    connectTimeoutMs: int(process.env.REDIS_CONNECT_TIMEOUT_MS, 1500),
    commandTimeoutMs: int(process.env.REDIS_COMMAND_TIMEOUT_MS, 1000),
  },

  http: {
    jsonMaxBytes: int(process.env.JSON_BODY_MAX_BYTES, 256 * 1024),
    formMaxBytes: int(process.env.FORM_BODY_MAX_BYTES, 64 * 1024),
    maxUrlLength: int(process.env.MAX_URL_LENGTH, 8 * 1024),
    maxHeaderCount: int(process.env.MAX_HEADER_COUNT, 100),
    requestTimeoutMs: int(process.env.REQUEST_TIMEOUT_MS, 20_000),
    aiTimeoutMs: int(process.env.AI_REQUEST_TIMEOUT_MS, 30_000),
    maxPageSize: int(process.env.MAX_PAGE_SIZE, 100),
  },

  concurrency: {
    aiGlobal: int(process.env.AI_MAX_CONCURRENCY, 8),
    aiPerUser: int(process.env.AI_MAX_CONCURRENCY_PER_USER, 2),
    streamsGlobal: int(process.env.STREAM_MAX_CONCURRENCY, 50),
  },
} as const

export type SecurityConfig = typeof securityConfig
