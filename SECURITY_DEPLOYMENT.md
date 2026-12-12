# Secure Deployment Guide

This guide is for operators running NEXUS outside a laptop. It assumes you have
read [SECURITY.md](SECURITY.md) and [SECURITY_AUDIT.md](SECURITY_AUDIT.md).

The application is hardened, but a secure deployment also requires a correct
network topology, a real secret manager, TLS, Redis and monitoring. This
document covers each.

---

## 1. Topology

```
                 ┌─────────────────────────────┐
Internet ──TLS──►│ CDN / WAF (optional)        │
                 └──────────────┬──────────────┘
                                │ TLS (or private link)
                 ┌──────────────▼──────────────┐
                 │ Reverse proxy / ingress     │  ← sets X-Forwarded-For / X-Real-IP
                 │ (Caddy, Nginx, ALB, ...)    │
                 └──────────────┬──────────────┘
                                │ HTTP, private network
                 ┌──────────────▼──────────────┐
                 │ Next.js standalone server   │  ← proxy.ts, route handlers
                 └───────┬──────────────┬──────┘
                         │              │
              ┌──────────▼───┐   ┌──────▼─────────┐
              │ Postgres     │   │ Redis          │
              │ (private)    │   │ (private, auth)│
              └──────────────┘   └────────────────┘
                         │
              ┌──────────▼───────────┐
              │ AI provider (egress) │  ← optional
              └──────────────────────┘
```

Rules:

- Only the reverse proxy is exposed to the internet. Node, Postgres and Redis
  live on a private network.
- The proxy must overwrite (not append to) client-supplied forwarding headers at
  the edge, then append the real peer.
- Terminate TLS at the proxy or CDN; forward `X-Forwarded-Proto: https`.
- Restrict egress from the app to the database, Redis, your email provider and
  the AI provider. Everything else can be denied.

---

## 2. Environment configuration

Start from [`.env.example`](.env.example). Production values that matter most:

```dotenv
NODE_ENV=production
NEXT_PUBLIC_SITE_URL=https://nexus.example.com

DATABASE_URL=postgresql://nexus:${DB_PASSWORD}@db.internal:5432/nexus?sslmode=require
REDIS_URL=rediss://:${REDIS_PASSWORD}@redis.internal:6379/0

RATE_LIMIT_FAIL_CLOSED=true
RATE_LIMIT_ALLOW_MEMORY_FALLBACK=false
RATE_LIMIT_KEY_PREFIX=nexus:prod:rl:

TRUST_PROXY=true
TRUSTED_PROXY_CIDRS=10.0.0.0/8,172.16.0.0/12,192.168.0.0/16
ALLOWED_ORIGINS=https://nexus.example.com

DEMO_LOGIN_ENABLED=false
AUTH_EXPOSE_LINKS=false

AI_API_KEY=<from secret manager>
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o-mini
```

Never commit `.env`. Inject secrets at runtime from your platform's secret
manager (Kubernetes Secret, AWS Secrets Manager, Doppler, Vault, ...). The image
should contain no secrets.

`NEXUS_AI_PROVIDER=mock` forces the deterministic provider; useful for staging
without an external dependency.

---

## 3. Build and run

```bash
npm ci
npm run build          # next build + standalone copy
npm start              # NODE_ENV=production node .next/standalone/server.js
```

The build fails on TypeScript errors (`ignoreBuildErrors` was removed on
purpose). Do not add it back.

Recommended container settings:

```yaml
environment:
  NODE_ENV: production
readOnlyRootFilesystem: true
allowPrivilegeEscalation: false
runAsNonRoot: true
capabilities:
  drop: ["ALL"]
resources:
  requests: { cpu: "250m", memory: "512Mi" }
  limits:   { cpu: "1",    memory: "1Gi" }
```

The app writes nothing to disk at runtime except the SQLite demo database (do
not use SQLite in production) and logs to stdout. Mount a read-only filesystem
and let the platform collect logs.

---

## 4. Reverse proxy

### Caddy (production)

```caddyfile
nexus.example.com {
    encode zstd gzip

    # Security headers are also set by the app; keep the edge ones consistent.
    header {
        Strict-Transport-Security "max-age=63072000; includeSubDomains; preload"
        X-Content-Type-Options "nosniff"
        Referrer-Policy "strict-origin-when-cross-origin"
        -Server
    }

    # The app reads the real client from these headers.
    reverse_proxy 127.0.0.1:3000 {
        header_up X-Real-IP {remote_host}
        header_up X-Forwarded-For {remote_host}
        header_up X-Forwarded-Proto {scheme}
        header_up X-Forwarded-Host {host}
    }

    # Do not proxy arbitrary ports. The development Caddyfile in this repo is
    # for local previews only and must not be deployed.
}
```

The repository `Caddyfile` (port `81`, `XTransformPort` query) is a development
convenience. It rewrites `X-Forwarded-For` to the peer address, which is correct
for local use but should not be used as-is in production.

### Nginx

```nginx
server {
    listen 443 ssl http2;
    server_name nexus.example.com;

    ssl_certificate     /etc/ssl/nexus/fullchain.pem;
    ssl_certificate_key /etc/ssl/nexus/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    client_max_body_size 1m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $remote_addr;  # overwrite, do not trust inbound
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
    }
}
```

If you are behind a CDN/ALB, set `TRUSTED_PROXY_CIDRS` to that layer's ranges and
ensure it appends the client address correctly. A misconfigured chain either
collapses every user into one bucket or trusts spoofable values; both are
incidents.

### Edge rate limiting

The application limiter protects business operations. Add a coarse edge limit
(per IP) for volumetric floods:

- Nginx `limit_req_zone`, Cloudflare rate limiting, AWS WAF rate-based rules, or
  your ingress controller.
- Keep it generous enough that legitimate bursts (page load fan-out) are not
  blocked; the app policy is the fine-grained control.

---

## 5. Redis

- Private network only; require a password and TLS (`rediss://`).
- `maxmemory-policy noeviction` (or `allkeys-lru`) is acceptable: counters are
  disposable.
- One logical database per environment; use `RATE_LIMIT_KEY_PREFIX` as a second
  guard.
- Prefer a managed Redis with automatic failover. If Redis is unavailable:
  - Fail-closed policies return `503` with `Retry-After`.
  - Fail-open read policies fall back to the in-memory store and log
    `rate_limit.memory_fallback`.
  - This is a **security incident** for credential endpoints; alert on it.
- Do not expose Redis to the internet or to the same ingress as user traffic.

---

## 6. Database

- Use Postgres in production; SQLite is for the demo only.
- Least-privilege role: `SELECT, INSERT, UPDATE, DELETE` on application tables;
  no `SUPERUSER`, no `CREATEDB`.
- Enforce TLS (`sslmode=require` or stricter) and verify the server certificate.
- Back up regularly and test restores. Session and token tables contain hashes,
  not plaintext secrets, but audit logs are sensitive.
- Run migrations as a separate job with a dedicated role, not as the runtime
  user.

---

## 7. Cookies, TLS and headers

- Production sessions use `__Host-nexus_session`: `Secure`, `Path=/`, no
  `Domain`, `HttpOnly`, `SameSite=Lax`. The `__Host-` prefix is only valid over
  HTTPS, so TLS is mandatory.
- HSTS is emitted with `max-age=63072000; includeSubDomains; preload`. Make sure
  every subdomain is HTTPS before enabling `preload`.
- The app sets CSP and the baseline headers. Avoid duplicating `Content-Security-Policy`
  at the edge; if you must, keep the nonce generated by the app.
- Do not add `unsafe-inline` or `unsafe-eval` to `script-src` in production.
- If you use a CDN, ensure it does not cache authenticated HTML or API responses.
  All API responses set `Cache-Control: no-store`.

---

## 8. Email

The demo adapter logs messages. In production:

1. Implement `deliver()` in `src/lib/mailer.ts` with your provider (Resend, SES,
   Postmark, ...).
2. Keep `AUTH_EXPOSE_LINKS=false`. It returns one-time links in API responses and
   is a development aid only.
3. Configure SPF, DKIM and DMARC for the sending domain.
4. Rate-limit verification/reset emails (already enforced per user/IP in the
   app), and monitor bounce/complaint rates.

---

## 9. AI provider

- Store `AI_API_KEY` in a secret manager.
- Restrict egress to the provider host.
- Treat prompts, retrieved documents and incident data as data sent to a third
  party; review retention and training terms.
- The app enforces per-user/global concurrency and a 30-second timeout, and falls
  back to the deterministic provider on failure.
- If you do not want any external calls, leave `AI_API_KEY` empty or set
  `NEXUS_AI_PROVIDER=mock`.

---

## 10. Logging and monitoring

Security events are JSON lines on stdout (`type: "security"`). Ship them to your
SIEM/log store.

Alert on at least:

| Event | Why |
| --- | --- |
| `rate_limit.redis_unavailable`, `rate_limit.store_error` | Protection may be degraded |
| `rate_limit.missing_store` | Misconfigured production |
| `auth.login.failed` spike | Credential stuffing |
| `auth.login.account_rate_limited` | Targeted brute force |
| `auth.change_password.failed` | Session/token abuse |
| `request.unhandled_error` spike | Possible exploitation attempt or bug |
| HTTP 5xx rate, p95 latency | Availability |

Also monitor:

- Redis latency and evictions.
- Database connection saturation and slow queries.
- Container restarts and OOM kills.
- Disk/queue depth for your log pipeline.

Never log request bodies, cookies, `Authorization` headers or one-time links.
The built-in logger redacts secret-shaped keys, but application code must not
pass raw secrets to it.

### Health checks

- `GET /api` is a liveness probe. It returns `200` with `{status:"ok"}` and is
  rate-limited but fails open, so an uptime monitor is never blocked by Redis.
- Use a separate TCP/HTTP check for readiness (the platform can check the port
  directly).
- Do not expose detailed dependency health (DB/Redis) publicly; keep deep
  checks on the private network.

---

## 11. Scaling notes

- The rate limiter is shared through Redis and scales horizontally.
- AI and SSE concurrency caps are **per process**. With `N` replicas the global
  cap is roughly `N × limit`; add an ingress-level concurrency limit if you need
  a hard global bound.
- Session validation is a database read per request. Keep the connection pool
  sized to your database and cache nothing session-related at the edge unless
  you fully understand revocation.
- Horizontal scaling makes the in-memory rate-limit fallback incorrect. Never
  enable `RATE_LIMIT_ALLOW_MEMORY_FALLBACK` with more than one replica.

---

## 12. Backup, recovery and rotation

- Back up the database on a schedule; encrypt backups; test restores quarterly.
- Rotate `AI_API_KEY`, database credentials and the Redis password on a schedule
  and immediately after any suspected exposure.
- Session revocation: a user can sign out all devices from settings; an operator
  can delete rows from `AuthSession` for a user to force re-authentication.
- There is no application-wide signing key for sessions (tokens are opaque and
  hashed), so rotating `SESSION_COOKIE` is not required on a schedule. Rotating
  database credentials requires a restart.

---

## 13. Pre-flight checklist

- [ ] TLS everywhere; HTTP redirects to HTTPS; HSTS enabled.
- [ ] `NODE_ENV=production`
- [ ] `REDIS_URL` configured, private, authenticated; fail-closed enabled.
- [ ] `TRUST_PROXY=true` with narrow `TRUSTED_PROXY_CIDRS`; proxy overwrites
      `X-Forwarded-For`.
- [ ] `ALLOWED_ORIGINS` and `NEXT_PUBLIC_SITE_URL` set to the public origin.
- [ ] `DEMO_LOGIN_ENABLED=false` and `AUTH_EXPOSE_LINKS=false`.
- [ ] Secrets injected at runtime, not baked into the image.
- [ ] `npm run build`, `npm run test:security` and the smoke test pass in CI.
- [ ] `npm audit --omit=dev` reviewed (see SECURITY_AUDIT.md for accepted items).
- [ ] Log shipping and alerts configured.
- [ ] Backups and restore tested.
- [ ] Container runs as non-root, read-only root filesystem, dropped capabilities.
- [ ] Edge rate limit / WAF configured for volumetric floods.
- [ ] Incident response contacts and runbook available
      ([docs/security/INCIDENT_RESPONSE.md](docs/security/INCIDENT_RESPONSE.md)).
