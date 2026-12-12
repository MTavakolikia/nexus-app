# Security Policy

NEXUS is an engineering control plane. It stores service metadata, deployment
history, incident timelines, audit logs and — in a real deployment — session
credentials and password hashes. We treat every installation as
security-sensitive by default.

This document describes the security model, the controls that are actually
implemented in this repository, and how to report a problem.

---

## Reporting a vulnerability

**Do not open a public GitHub issue for a security problem.**

- Email: `security@nexus.example` (replace with your operational mailbox)
- Include: affected version/commit, reproduction steps, impact and any proof of
  concept.
- We aim to acknowledge within 2 business days and to ship a fix or mitigation
  within 30 days for high-severity issues.
- Please give us a reasonable window to remediate before public disclosure.

If you are running a hosted instance of NEXUS, also rotate any credential that
may have been exposed and follow [docs/security/INCIDENT_RESPONSE.md](docs/security/INCIDENT_RESPONSE.md).

---

## Supported versions

| Version | Supported |
| --- | --- |
| `main` / latest release | Yes |
| Older tags | Best effort |

Security fixes land on `main` first and are backported when the change is small
and low-risk.

---

## Security model

### Trust boundaries

```
Internet
   │  TLS terminated here
   ▼
Reverse proxy / CDN  ──►  Next.js (proxy.ts + route handlers)  ──►  Prisma  ──►  Database
   │                              │
   │                              └──►  Redis (rate limiting)
   │
   └──►  AI provider (optional, OpenAI-compatible HTTP API)
```

- The **reverse proxy** is the only component allowed to assert the client IP.
  `X-Forwarded-For` is parsed right-to-left and hops inside
  `TRUSTED_PROXY_CIDRS` are skipped. Direct clients cannot rotate identifiers by
  forging headers.
- **`src/proxy.ts`** is a fast edge guard: correlation IDs, CSP nonce, security
  headers, cross-origin API rejection and a cookie-presence check. It is **not**
  the authorization boundary.
- **Every route handler and server action** independently validates the session,
  the permission, ownership of the resource and the input schema. A request that
  never reaches the proxy (direct-to-Node deployments, internal calls) is still
  safe.
- **Prisma** uses parameterized queries for all user input. Raw SQL is not used.
- **Redis** is the shared rate-limit counter store. It never receives raw
  identifiers — only SHA-256 hashes of `dimension:value`.

### What the application does not trust

| Input | Handling |
| --- | --- |
| `X-Forwarded-For`, `X-Real-IP`, `Forwarded` | Parsed with CIDR-aware trusted-proxy logic |
| `Origin` / `Referer` / `Sec-Fetch-Site` | Validated on every state-changing API call |
| Request body | Read through a byte-limited reader, then validated with Zod |
| `Content-Type` | Must be JSON for JSON endpoints (415 otherwise) |
| URL / query string | Length-bounded; filters and pagination are clamped |
| Cookies | Opaque tokens; only the SHA-256 hash is stored server-side |
| Markdown from the AI | Rendered with raw HTML disabled and links forced to `noopener` |
| Client-side UI guards | Convenience only; never relied on for authorization |

---

## Implemented controls

### Authentication

- Passwords hashed with **scrypt** (`N=32768, r=8, p=1`, 64-byte key) using the
  **async** variant in request paths so a login cannot block the event loop.
- Transparent re-hashing when an older/weaker hash is verified.
- Password policy: 12–128 characters, at least one letter and one number, no
  whitespace, common-password denylist.
- Login is timing-equalized: an unknown account still performs a scrypt
  verification against a dummy hash.
- Generic error messages on login, signup, forgot-password and reset.
- Email verification and password reset use random 32-byte one-time tokens; only
  the hash is stored; tokens are single-use and expire (24 h / 1 h).
- Completing a password reset revokes **every** session for that user.

### Sessions

- Opaque 32-byte tokens, SHA-256 hashed at rest.
- Cookie: `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` in production, and the
  `__Host-` prefix in production (`__Host-nexus_session`).
- Absolute lifetime 30 days; idle timeout 7 days; `lastUsedAt` touched at most
  every 5 minutes.
- Concurrent sessions per user are capped (oldest revoked first).
- Password change and password reset destroy all existing sessions.
- Users can list and revoke their own sessions from the settings screen.

### Authorization

- Central RBAC in `src/lib/rbac.ts`; permissions are checked server-side with
  `authGate(permission)` in every mutating route.
- Ownership checks on resources that belong to a user (AI conversations,
  sessions).
- The read-only `USER` role can read services but is denied `/api/security`,
  audit and write endpoints.

### Rate limiting and abuse prevention

See [docs/security/RATE_LIMITING.md](docs/security/RATE_LIMITING.md) for the full
policy table. Summary:

- Redis-backed, atomic Lua counters in production; in-memory only for
  development or an explicit single-node opt-in.
- Multi-dimensional policies (IP, account, user, endpoint).
- Progressive exponential blocks.
- `429` with `Retry-After`, `RateLimit-*` and `X-RateLimit-*` headers.
- Sensitive endpoints **fail closed** when Redis is unreachable; the failure is
  logged and returns `503` with `Retry-After`.
- 429/503 responses never leak whether an account exists.

### Input and output

- JSON bodies are streamed through a hard byte limit (`JSON_BODY_MAX_BYTES`,
  default 256 KiB) and rejected with `413`.
- Zod schemas at every API boundary; no `any` in security-critical code.
- Pagination and query filters are clamped (`getBoundedInt`, `getPageParams`,
  per-route `take` caps).
- Expresssive operations (AI calls, SSE streams) have process-level concurrency
  caps and upstream timeouts.
- React escapes rendered content by default; the AI chat markdown renderer
  disables raw HTML and sanitizes links.

### Browser hardening (`src/proxy.ts`)

- Nonce-based CSP with `strict-dynamic`; no `unsafe-inline` for scripts.
- `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
  `Referrer-Policy: strict-origin-when-cross-origin`, restrictive
  `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`.
- `Strict-Transport-Security` in production.
- `X-Request-Id` everywhere; request IDs are propagated to logs.
- `poweredByHeader: false`.

### Logging

- Structured JSON security events (`src/lib/security/log.ts`).
- Secret-shaped keys (`password`, `token`, `secret`, `authorization`, `cookie`,
  `api_key`, `credential`, `session`) are redacted.
- Email addresses and other identifiers are hashed before logging.
- Raw request bodies, passwords and one-time links are never logged in
  production.

---

## Security-relevant configuration

Copy `.env.example` and set at minimum:

| Variable | Production guidance |
| --- | --- |
| `DATABASE_URL` | Managed Postgres with TLS and least-privilege credentials |
| `REDIS_URL` | Required; TLS + auth; private network only |
| `RATE_LIMIT_FAIL_CLOSED` | `true` |
| `RATE_LIMIT_ALLOW_MEMORY_FALLBACK` | `false` |
| `TRUST_PROXY` | `true` only behind a proxy you control |
| `TRUSTED_PROXY_CIDRS` | Narrow to your proxy/load-balancer ranges |
| `ALLOWED_ORIGINS` | The public origin(s) only |
| `DEMO_LOGIN_ENABLED` | `false` |
| `AUTH_EXPOSE_LINKS` | `false` |
| `AI_API_KEY` | Store in a secret manager, never in the image |

Full deployment guidance: [SECURITY_DEPLOYMENT.md](SECURITY_DEPLOYMENT.md).

---

## Known limitations

- The demo email adapter writes messages to the server log. Wire a real
  transactional provider before production; do not enable `AUTH_EXPOSE_LINKS` in
  production.
- `DEMO_LOGIN_ENABLED` is force-disabled in production but should also be unset
  in shared staging environments.
- The AI provider is optional. When `AI_API_KEY` is absent, a deterministic
  in-process provider is used.
- Dependency audit findings are tracked in [SECURITY_AUDIT.md](SECURITY_AUDIT.md).

---

## Related documents

- [SECURITY_AUDIT.md](SECURITY_AUDIT.md) — prioritized audit, findings, residual risk
- [SECURITY_DEPLOYMENT.md](SECURITY_DEPLOYMENT.md) — infrastructure hardening
- [docs/security/RATE_LIMITING.md](docs/security/RATE_LIMITING.md) — policies and operations
- [docs/security/INCIDENT_RESPONSE.md](docs/security/INCIDENT_RESPONSE.md) — runbooks
