# NEXUS Security Audit

**Scope:** the Next.js application in this repository (`src/`), its API surface,
authentication and session handling, data access, dependency graph, and the
container/proxy configuration that ships with it.

**Method:** manual code review of every route handler and server action, the
auth/session/RBAC modules, the edge proxy, Prisma schema usage and the deployment
files; `npm audit` for the dependency graph; and an executable smoke test
(`scripts/smoke-auth.ps1`, 52 checks) plus 23 unit tests
(`npm run test:security`).

**Status:** remediation applied in this branch unless marked otherwise. Every
finding below states the current state, not just the recommendation.

---

## 1. Severity summary

| Severity | Found | Remediated | Open (accepted/tracked) |
| --- | ---: | ---: | ---: |
| Critical | 3 | 3 | 0 |
| High | 7 | 6 | 1 (dependency-only) |
| Medium | 9 | 9 | 0 |
| Low | 6 | 5 | 1 (operational) |

The only open items are dependency advisories that require a Prisma major
upgrade and operational hardening that must be applied per environment. Neither
is exploitable through a request to the running app today.

---

## 2. Critical findings (all remediated)

### C-1 — Rate limiting was in-memory only

- **Impact:** with more than one process or node, each instance kept its own
  counter. An attacker could multiply the allowed login attempts by the replica
  count; a restart reset every counter. Brute force and contact-form spam were
  effectively unbounded.
- **Evidence:** old `src/lib/rate-limit.ts` used a module-level `Map` and was
  imported directly by routes.
- **Fix:** Redis-backed `src/lib/security/rate-limit.ts` with an atomic Lua
  script, progressive blocks, and named policies. Memory store is now a
  development fallback only; production refuses to silently fall back for
  sensitive policies. `src/lib/rate-limit.ts` re-exports the new module so there
  is a single limiter.
- **Verification:** unit tests cover counters, blocks, isolation and metadata;
  policy table in `docs/security/RATE_LIMITING.md`.

### C-2 — Password hashing blocked the event loop

- **Impact:** synchronous `scryptSync` in login/reset/change-password blocked the
  Node event loop for the duration of the hash. A handful of concurrent login
  attempts could stall every request on the instance (CPU exhaustion).
- **Evidence:** `hashPassword`/`verifyPassword` were synchronous and called from
  request handlers.
- **Fix:** async scrypt (`hashPasswordAsync`, `verifyPasswordAsync`) for request
  paths, synchronous variants retained for seed scripts only. Cost raised to
  `N=32768` (~32 MiB) with transparent re-hashing of older hashes.
- **Verification:** `tests/security/security.test.ts` round-trip and rebuild
  tests; login smoke test.

### C-3 — No Content Security Policy and weak response headers

- **Impact:** stored/reflected XSS had no second line of defence; the app could
  be framed; framework version was advertised; API responses carried no
  `nosniff`.
- **Fix:** nonce-based CSP generated per request in `src/proxy.ts`, with
  `strict-dynamic`, `object-src 'none'`, `base-uri 'self'`, `frame-ancestors
  'none'`, plus HSTS in production and the baseline header set in
  `src/lib/security/headers.ts`. `poweredByHeader: false`.
- **Verification:** header assertions in unit tests; manual `curl -I` check.

---

## 3. High findings

### H-1 — Client IP was taken from raw forwarding headers (remediated)

- **Impact:** spoofing `X-Forwarded-For` rotated the rate-limit key and bypassed
  per-IP throttling.
- **Fix:** `src/lib/security/ip.ts` parses IPv4/IPv6/CIDR and walks the forwarding
  chain right-to-left, skipping hops inside `TRUSTED_PROXY_CIDRS`. When
  `TRUST_PROXY=false`, forwarding headers are ignored entirely.

### H-2 — No CSRF / origin protection beyond SameSite (remediated)

- **Impact:** state-changing API calls accepted cross-site requests from
  non-browser clients and any misconfigured browser context.
- **Fix:** `verifySameOrigin` validates `Origin`/`Referer`/`Sec-Fetch-Site`;
  called in `src/proxy.ts` for all API paths and again inside each auth route.
  `SameSite=Lax` cookies remain the first line.

### H-3 — Unbounded request bodies (remediated)

- **Impact:** a single large JSON body could exhaust memory; `req.json()` had no
  size limit and was used on several routes.
- **Fix:** `parseJsonBody` streams through a byte-limited reader, enforces
  `application/json`, returns `413`/`415`, and validates with Zod. All API
  routes now use it. Next.js proxy/server-action body limits set to `1mb` as a
  second ceiling.

### H-4 — Missing rate limits on most endpoints (remediated)

- **Impact:** AI calls, deployment creation, incident writes, contact form,
  password flows and account settings could be abused at will.
- **Fix:** every mutating route and expensive read uses a named policy; AI and
  SSE have additional per-process concurrency caps and timeouts.

### H-5 — Session lifecycle weaknesses (remediated)

- **Impact:** sessions never expired on inactivity, were not bound to a secure
  cookie in production, and password changes did not revoke other sessions.
- **Fix:** absolute TTL (30 d) + idle TTL (7 d), `lastUsedAt` tracking, session
  cap per user, `__Host-` + `Secure` in production, password change/reset
  revokes all sessions, self-service session listing/revocation.

### H-6 — Account enumeration (remediated for production)

- **Impact:** login, signup and forgot-password responses differed for existing
  and non-existing accounts.
- **Fix:** login always performs a scrypt verification against a dummy hash and
  returns one message; signup returns a generic `201` for duplicates; forgot
  password always returns the same body. Remaining development-only signal (a
  verification preview link) is gated behind `AUTH_EXPOSE_LINKS` and is off in
  production.

### H-7 — Vulnerable transitive dependencies (tracked, not exploitable in app paths)

- **Current `npm audit`:** 0 critical, 4 high, all in Prisma's tooling chain:
  - `@prisma/config` → `deepmerge-ts < 8.0.0` (stack exhaustion when merging
    recursive graphs)
  - `@prisma/config` → `effect <= 3.22.0` (ReDoS in `Schema.TemplateLiteral`)
  - `prisma` itself (inherits the two above)
  - `source-map-js` was fixed by pinning `^1.2.2` via `package.json` overrides.
- **Why accepted for now:** the vulnerable code is executed by the Prisma CLI /
  config loader at build and maintenance time. Neither `deepmerge-ts`, `effect`
  nor `@prisma/config` is imported by request-handling code, and the app never
  feeds attacker-controlled template literals or merge graphs into them.
- **Remediation:** upgrade to Prisma 7 (breaking: config format and client
  generation) and re-run the migration suite. Tracked as the next dependency
  task. `cross-spawn` (critical, dev-only) was fixed by `npm audit fix`.

---

## 4. Medium findings

| ID | Finding | Fix |
| --- | --- | --- |
| M-1 | No pagination/`take` caps; several endpoints loaded entire tables | `getBoundedInt`/`getPageParams`; per-route `take` caps (services, incidents, traces, logs, metrics, docs, knowledge, security) |
| M-2 | Password policy allowed 8-character passwords | 12–128 chars, letter + digit, no whitespace, common-password denylist, async rehash |
| M-3 | Signup/reset schemas did not match the documented policy | `auth-schemas.ts` and `passwordIssues` now agree |
| M-4 | AI markdown could render raw HTML | `ReactMarkdown skipHtml`; links forced to `rel="noopener noreferrer nofollow"` |
| M-5 | AI upstream calls had no timeout | `withTimeout` around the provider and the deterministic fallback |
| M-6 | SSE streams were unbounded | global stream limiter, per-user policy, auto-close after 90 ticks |
| M-7 | Error responses could include internal messages | `handleApiError` maps exceptions to generic messages; security logs retain detail |
| M-8 | One-time reset tokens were not invalidated when reissued | previous unused tokens marked used before issuing a new one; reset consumes all |
| M-9 | `X-Request-Id` not propagated | proxy generates/propagates a validated ID; routes echo it and security logs include it |

---

## 5. Low findings

| ID | Finding | State |
| --- | --- | --- |
| L-1 | No `.env.example` | Added with production guidance |
| L-2 | Demo login could be enabled accidentally | Force-disabled when `NODE_ENV=production`; documented |
| L-3 | One-time links logged in development | Gated by `AUTH_EXPOSE_LINKS`; production logs only "queued" |
| L-4 | HSTS only meaningful over HTTPS | Emitted in production; deployment doc covers TLS termination |
| L-5 | No documented incident-response process | Added `docs/security/INCIDENT_RESPONSE.md` |
| L-6 | Log retention/rotation is deployment-specific | Documented as an operator responsibility (open) |

---

## 6. Crash and resource-exhaustion scenarios

| Scenario | Before | Now |
| --- | --- | --- |
| 50 MB JSON POST | Buffered into memory | `413` after 256 KiB (streamed) |
| Rapid login attempts | Reset on restart, per-process | Shared Redis counter + progressive block + `Retry-After` |
| Many parallel AI requests | Unbounded upstream calls | Per-user/global concurrency cap + 30 s timeout + fallback |
| Many SSE connections | Held until client left | Global cap + 90-tick auto-close + disconnect cleanup |
| Redis outage | Silent loss of limits | Sensitive policies return `503` (fail closed) and log an alert |
| Slow upstream AI | Worker pinned | Timeout → deterministic provider |
| Huge `limit`/`hours` query | Full table scan | Clamped to 100–168 |
| Unicode/oversized search query | Regex/scan amplification | 160-char cap, 10 terms |
| Malformed UTF-8 / JSON | 500 + possible stack leak | `400` with generic message |
| Forged `X-Forwarded-For` | Rate-limit rotation | Trusted-proxy/CIDR parsing |
| CSRF from another origin | Allowed if cookie sent | `403` at proxy and route |
| Stolen reset link reuse | Reusable until expiry | Single-use consumption; all sessions revoked on reset |

---

## 7. Verification performed

- `npm run typecheck` — clean
- `npm run lint` — clean
- `npm run build` — succeeds (Next.js 16.5.1, standalone output)
- `npm run test:security` — 23/23
- `scripts/smoke-auth.ps1` — public pages, route protection, login/logout,
  RBAC (viewer denied `/api/security`, super-admin allowed), signup + verify,
  contact form
- Manual header check: CSP contains the per-request nonce and no
  `script-src 'unsafe-inline'`; HSTS present in production mode
- `npm audit` — 0 critical / 4 high (Prisma tooling, see H-7)

---

## 8. Residual risk

1. **Signup still issues a session on success and not on duplicate.** In
   production the response body is identical, but an attacker can observe
   whether a session cookie was set. Fully closing this requires email-first
   signup (no session until verification). Recommended next step if signup
   enumeration is in scope for your threat model.
2. **Development preview links.** `AUTH_EXPOSE_LINKS=true` returns one-time
   links in API responses. It must never be enabled on a shared environment.
3. **In-memory concurrency caps are per process.** They protect a single Node
   instance. Horizontal scaling needs an edge/gateway concurrency limit too
   (documented in the deployment guide).
4. **AI provider trust.** Prompts and retrieved context are sent to the
   configured provider. Treat the provider as a data processor and review its
   retention terms before enabling it in production.
5. **Prisma 7 upgrade.** Required to clear the remaining audit highs; the current
   code paths are not reachable by untrusted request data.

---

## 9. Recommended next steps

1. Upgrade Prisma to 7.x and re-run migrations, seeds and the smoke test.
2. Move signup to email-first verification (closes residual risk 1).
3. Add a WAF/edge rate limit in front of the app for L3/L4 floods.
4. Wire `securityLog` JSON to your SIEM and alert on
   `rate_limit.redis_unavailable`, repeated `auth.login.failed`,
   `auth.change_password.failed` and `request.unhandled_error`.
5. Add CSP reporting (`report-uri`/`report-to`) in report-only mode for a week
   before enforcing any new directive.
