# Rate Limiting

NEXUS uses a single, centralized, policy-based rate limiter:
[`src/lib/security/rate-limit.ts`](../../src/lib/security/rate-limit.ts).
`src/lib/rate-limit.ts` re-exports it so there is exactly one implementation in
the application.

The design goals, in order:

1. **Shared state.** All replicas count against the same Redis keys.
2. **Multi-dimensional.** An endpoint can count by IP, account, user and
   endpoint at the same time, and the strictest bucket wins.
3. **Fail loud, fail closed.** If Redis is unreachable, sensitive endpoints
   return `503` and the incident is logged; protection is never silently
   disabled.
4. **No raw identifiers.** Keys contain a SHA-256 of `dimension:value`, so Redis
   never stores email addresses, session tokens or user IDs.
5. **Useful clients.** `429`/`503` responses carry `Retry-After` and
   `RateLimit-*` headers.

---

## Architecture

```
request
  │
  ├─ resolveClientIp() ── trusted-proxy aware, spoof-resistant
  ├─ authGate()       ── session + permission (for authenticated routes)
  │
  ▼
enforcePolicy('auth.login.account', { ip, account })
  │
  ├─ bucket "ip"      → SHA-256 → Redis key → INCR/PEXPIRE (Lua, atomic)
  ├─ bucket "account" → SHA-256 → Redis key → INCR/PEXPIRE
  │
  ▼
combineDecisions()  ── deny if any bucket is blocked; report the longest Retry-After
  │
  ├─ allowed  → handler runs
  └─ denied   → 429 (limit) or 503 (store unavailable)
```

### Stores

| Store | When | Notes |
| --- | --- | --- |
| Redis (`ioredis`) | `REDIS_URL` set | Atomic Lua counter + progressive block key. Required in production. |
| Memory (`Map`) | Development, or `RATE_LIMIT_ALLOW_MEMORY_FALLBACK=true` | Per process. Only safe for a single node. Logged as degraded. |
| Unavailable | Redis configured but unreachable, fail-closed policy | `503` + `Retry-After: 30`, `rate_limit.store_error` logged at `error`. |

Redis is contacted lazily on the first request. A failed connection is retried
after a 5-second back-off to avoid hammering a down server. The client is
configured with `enableOfflineQueue: false`, a connect timeout and a command
timeout, so a hung Redis cannot hang a request.

### Redis data model

| Key | Type | TTL |
| --- | --- | --- |
| `nexus:rl:<policy>:<bucket>:<hash>` | counter (string) | the policy window |
| `nexus:rl:<policy>:<bucket>:<hash>:block` | block flag | current block duration |
| `nexus:rl:<policy>:<bucket>:<hash>:block:strikes` | strike counter | 6 hours |

The prefix is configurable with `RATE_LIMIT_KEY_PREFIX`. Use a distinct prefix
per environment so staging traffic cannot consume production budgets.

### Progressive blocks

Each time a bucket crosses its limit, the block doubles:

```
block = min(baseBlock × 2^(strikes-1), maxBlock), at least the remaining window
```

Strike memory lasts 6 hours, so repeated abuse is punished progressively while a
one-off burst recovers quickly.

---

## Policies

All limits are per the stated window **per identifier**.

### Authentication

| Policy | Identifier | Limit | Window | Block | Fail closed |
| --- | --- | ---: | --- | --- | :---: |
| `auth.login.ip` | client IP | 40 | 15 min | 1 min → 15 min | Yes |
| `auth.login.account` | email (hashed) | 10 | 15 min | 2 min → 30 min | Yes |
| `auth.signup.ip` | client IP | 8 | 1 hour | 5 min → 1 hour | Yes |
| `auth.forgot.ip` | client IP | 10 | 15 min | 2 min → 30 min | Yes |
| `auth.forgot.account` | email (hashed) | 4 | 15 min | 5 min → 1 hour | Yes |
| `auth.reset.ip` | client IP | 12 | 1 hour | 5 min → 1 hour | Yes |
| `auth.verify.ip` | client IP | 20 | 1 hour | 2 min → 30 min | Yes |
| `auth.resend-verification.user` | user ID | 3 | 1 hour | 10 min → 1 hour | Yes |
| `auth.change-password.user` | user ID | 6 | 1 hour | 10 min → 1 hour | Yes |
| `auth.profile.user` | user ID | 30 | 1 hour | default | No |
| `auth.sessions.user` | user ID | 60 | 1 hour | default | No |

### Product endpoints

| Policy | Identifier | Limit | Window | Block | Fail closed |
| --- | --- | ---: | --- | --- | :---: |
| `contact.ip` | client IP | 5 | 1 hour | 10 min → 1 hour | Yes |
| `ai.chat.user` | user ID + IP | 20 + 40 | 5 min | 30 s → 5 min | Yes |
| `deployments.create.user` | user ID | 10 | 1 hour | default | Yes |
| `deployments.stream.user` | user ID | 30 | 5 min | default | No |
| `incidents.create.user` | user ID | 10 | 1 hour | default | Yes |
| `incidents.write.user` | user ID | 60 | 1 hour | default | No |
| `flags.write.user` | user ID | 60 | 1 hour | default | No |
| `api.read.user` | user ID | 240 | 1 min | default | No |
| `api.read.ip` | client IP | 600 | 1 min | default | No |

A "default" block is `min(window, 1 minute)`.

Read policies are deliberately generous: they protect the database from a
runaway tab loop, not from a determined user. They fail **open** because a Redis
outage must not take the whole product offline; mutating and credential-handling
policies fail **closed**.

---

## Response contract

Every denied request returns JSON and rate-limit metadata:

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 42
RateLimit-Limit: 10
RateLimit-Remaining: 0
RateLimit-Reset: 42
RateLimit-Policy: auth.login.account
X-RateLimit-Limit: 10
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 42
X-RateLimit-Store: redis
Cache-Control: no-store
Content-Type: application/json; charset=utf-8

{"error":"Too many attempts for this account. Try again in a few minutes.","retryAfter":42}
```

When Redis is unavailable for a fail-closed policy:

```http
HTTP/1.1 503 Service Unavailable
Retry-After: 30
X-RateLimit-Store: unavailable
X-RateLimit-Degraded: 1

{"error":"Request protection is temporarily unavailable. Try again shortly.","retryAfter":30}
```

`RateLimit-*` follows the IETF draft naming; `X-RateLimit-*` is kept for
compatibility with common clients and load balancers.

---

## Using the limiter

```ts
import { enforcePolicy, rateLimitResponse } from '@/lib/security/rate-limit'
import { clientIp } from '@/lib/api-auth'

export async function POST(req: Request) {
  const limit = await enforcePolicy('incidents.create.user', { user: session.id, ip: clientIp(req) })
  if (!limit.allowed) return rateLimitResponse(limit, 'Too many incidents. Try again later.')

  // ...handler
}
```

Rules for new code:

1. Add a named policy to `RATE_LIMIT_POLICIES`; do not invent an ad-hoc key.
2. Pass every dimension the policy declares. Missing identifiers fall back to a
   shared `anonymous` bucket (never a free pass).
3. Mark credential and write endpoints `failClosed: true`.
4. Keep limits in the registry, not in the route.
5. Use `rateLimitResponse()` so headers stay consistent.

### Adding a policy

```ts
'myfeature.write.user': {
  buckets: [bucket('user', 'user', 30, HOUR, { blockMs: MINUTE, maxBlockMs: 10 * MINUTE, failClosed: true })],
},
```

Then call `enforcePolicy('myfeature.write.user', { user: session.id })`.

---

## Configuration

| Variable | Default | Meaning |
| --- | --- | --- |
| `REDIS_URL` | unset | Required for production. `redis://` or `rediss://`. |
| `RATE_LIMIT_KEY_PREFIX` | `nexus:rl:` | Namespace for all keys. |
| `RATE_LIMIT_FAIL_CLOSED` | `true` in production | Default for policies without an explicit flag. |
| `RATE_LIMIT_ALLOW_MEMORY_FALLBACK` | `false` in production | Explicit single-node opt-in. |
| `REDIS_CONNECT_TIMEOUT_MS` | `1500` | Connection timeout. |
| `REDIS_COMMAND_TIMEOUT_MS` | `1000` | Per-command timeout. |
| `TRUST_PROXY` | `true` | Accept forwarding headers only behind a proxy. |
| `TRUSTED_PROXY_CIDRS` | loopback + RFC1918 | Peers allowed to supply client IPs. |

### Production checklist

- [ ] `REDIS_URL` points at a private, authenticated Redis (`rediss://` when
      possible).
- [ ] `RATE_LIMIT_FAIL_CLOSED=true`
- [ ] `RATE_LIMIT_ALLOW_MEMORY_FALLBACK=false`
- [ ] `TRUSTED_PROXY_CIDRS` is narrowed to your load balancer / ingress ranges.
- [ ] Redis persistence/HA matches your tolerance for losing counters (losing
      counters is safe; it only resets windows).
- [ ] Alert on `rate_limit.redis_unavailable` and `rate_limit.store_error`.
- [ ] The reverse proxy passes the real client IP and does not overwrite it with
      its own address for every hop.

---

## Testing

```bash
npm run test:security
```

Unit tests use the in-memory store and cover allow/deny transitions, bucket
isolation, named policies and response headers. The integration smoke test
(`scripts/smoke-auth.ps1`) exercises the auth and contact flows end to end.

To verify Redis mode manually:

```bash
REDIS_URL=redis://localhost:6379 npm run dev
redis-cli --scan --pattern 'nexus:rl:*' | head
```

To simulate an outage, stop Redis and call a fail-closed endpoint (for example
`POST /api/auth/login`). It must return `503` with `Retry-After`, never `200`.

---

## Operational notes

- Counters are intentionally ephemeral. Losing Redis resets windows; it does not
  lose user data.
- Memory fallback is reported as `X-RateLimit-Store: memory` and logged as
  degraded. Treat it as a production incident.
- Do not put Redis behind the same proxy as user traffic; it should only be
  reachable from the application network.
- The limiter hashes identifiers, so changing `REDIS_URL`/prefix starts fresh
  windows without exposing PII in the new store.
