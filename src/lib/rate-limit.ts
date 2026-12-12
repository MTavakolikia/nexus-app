// Backwards-compatible entry point.
//
// The implementation lives in `lib/security/rate-limit.ts` and is Redis-backed
// in production. Import from there in new code; this module only re-exports so
// there is a single limiter in the application.
export {
  RATE_LIMIT_POLICIES,
  enforcePolicy,
  rateLimit,
  rateLimitHeaders,
  rateLimitResponse,
  resetMemoryRateLimits,
  type RateLimitDecision,
  type RateLimitPolicyName,
} from './security/rate-limit'
