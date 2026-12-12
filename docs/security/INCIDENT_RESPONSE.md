# Incident Response

Short, actionable runbooks for the events most likely to affect NEXUS. Use them
alongside your organisation's incident process and severity definitions.

**Golden rules**

1. Preserve evidence before changing state (logs, container images, database
   snapshots).
2. Rotate exposed secrets first, then investigate.
3. Communicate through a channel that is not the compromised application.
4. Record a timeline as you go.

---

## Severity guide

| Severity | Examples | Target |
| --- | --- | --- |
| SEV-1 | Confirmed account takeover, database exfiltration, auth bypass | Immediate all-hands, rotate everything |
| SEV-2 | Credential stuffing succeeding, Redis down (auth degraded), RCE attempt | Respond within 1 hour |
| SEV-3 | Isolated XSS, dependency exploit attempt blocked, elevated 5xx | Same day |
| SEV-4 | Scanner noise, failed login bursts from one IP | Next business day |

---

## 1. Suspected credential compromise

**Signals:** unusual admin logins, spike in `auth.login.failed`, reports of
unexpected password changes, leaked `.env` or `AI_API_KEY`.

1. Identify affected users from `AuditLog` and `AuthSession` (by hash, IP, user
   agent, time window).
2. Force sign-out: delete `AuthSession` rows for the affected users (or use the
   "sign out everywhere" action). Password reset already revokes all sessions.
3. Reset passwords for affected accounts; require email verification.
4. Rotate secrets that may have been exposed:
   - `AI_API_KEY` at the provider, then update the secret manager.
   - Database credentials (create a new role/password, update, remove the old).
   - Redis password.
   - Any SMTP/provider keys.
5. Review `AuditLog` for actions taken during the window and revert changes
   (deployments, flags, incident edits).
6. If data was accessed, follow your breach-notification obligations.

---

## 2. Redis unavailable

**Signals:** `rate_limit.redis_unavailable`, `rate_limit.store_error`, login
returning `503`, `X-RateLimit-Store: unavailable`.

1. Confirm Redis reachability from the app network (DNS, TLS, auth, ACLs).
2. Check Redis memory/evictions, restarts and failover events.
3. **Do not** set `RATE_LIMIT_ALLOW_MEMORY_FALLBACK=true` with multiple replicas
   to "fix" it: that silently weakens brute-force protection. Only do it
   temporarily on a confirmed single-node deployment, and record the exception.
4. If the outage is prolonged, consider shedding load at the edge and temporarily
   rate-limiting at the proxy while Redis recovers. Keep fail-closed for auth.
5. After recovery, verify `redis_ready` events and that `X-RateLimit-Store` is
   `redis` again.
6. Treat the window as a potential brute-force opportunity: review
   `auth.login.failed` and account lockouts for the affected period.

---

## 3. Brute force / credential stuffing

**Signals:** `auth.login.account_rate_limited` spikes, many distinct IPs targeting
one account, high 401 rates.

1. The per-account policy already blocks an account after 10 attempts per 15
   minutes; the per-IP policy blocks 40 per 15 minutes.
2. Identify targeted accounts and notify them; require a password reset if there
   is evidence of success.
3. If distributed, add an edge/WAF rule for the source ranges and enable a
   stricter per-IP policy temporarily.
4. Check whether any attempt succeeded (`auth.login.success` after failures);
   treat a success as a SEV-1 and follow runbook 1.

---

## 4. XSS or malicious content report

1. Identify the injection point (AI markdown, knowledge content, incident text).
2. The renderer disables raw HTML and sanitizes links; if a new sink was added,
   remove it or route it through a sanitizer.
3. Add a CSP report-only directive if you need to find further sinks without
   breaking the app.
4. Force-reset sessions for users who may have been exposed.
5. Rotate any secret that the injected script could read. Note that session
   cookies are `HttpOnly`, so a script cannot read them directly.

---

## 5. Dependency advisory

1. Classify reachability: is the vulnerable package imported by request-handling
   code, build tooling, or not at all?
2. Patch or pin via `package.json` `overrides` when a compatible fix exists.
3. If the fix is a major upgrade, schedule it, update the audit document, and add
   a compensating control (WAF rule, input cap) in the meantime.
4. Re-run `npm audit`, `npm run test:security`, `npm run build` and the smoke test.

---

## 6. Data exposure via logs

1. Identify the log source and retention scope.
2. The built-in logger redacts secret-shaped keys, but application code can still
   pass a secret under a neutral key. Search the codebase for the field and fix
   the call site.
3. Purge affected log windows if your platform supports it; otherwise restrict
   access and let retention expire.
4. Rotate any secret that appeared in logs.

---

## 7. Post-incident

- Write a blameless postmortem within 5 business days for SEV-1/SEV-2.
- Include: timeline, root cause, detection, impact, what worked, what did not.
- Add at least one preventive action with an owner and a date.
- Update this document, the audit, or the tests when the runbook was incomplete.
- Verify the fix in staging with the same reproduction, then close.
