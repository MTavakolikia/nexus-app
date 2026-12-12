// Security unit tests.
//
// Run with: npm run test:security
//
// These tests cover the pure, security-critical helpers that do not need a
// database or a running server: trusted-proxy IP parsing, origin checks,
// bounded body parsing, rate-limit accounting, password hashing and CSP
// construction. Integration coverage lives in scripts/smoke-auth.ps1.

import assert from 'node:assert/strict'
import { describe, it, beforeEach } from 'node:test'

import {
  parseIp,
  parseCidr,
  ipInCidr,
  resolveClientIp,
  hashIdentifier,
} from '../../src/lib/security/ip'
import { verifySameOrigin } from '../../src/lib/security/origin'
import { readJsonBody, getPageParams, getBoundedInt, PayloadTooLargeError, UnsupportedMediaTypeError } from '../../src/lib/security/http'
import {
  enforcePolicy,
  rateLimit,
  resetMemoryRateLimits,
  rateLimitHeaders,
  RATE_LIMIT_POLICIES,
} from '../../src/lib/security/rate-limit'
import { hashPasswordAsync, verifyPasswordAsync, passwordIssues, passwordNeedsRehash } from '../../src/lib/password'
import { buildContentSecurityPolicy, securityHeaders } from '../../src/lib/security/headers'

describe('client IP resolution', () => {
  const trusted = ['127.0.0.0/8', '::1/128', '10.0.0.0/8']

  it('parses IPv4 and IPv6 addresses', () => {
    assert.equal(parseIp('192.168.1.1')?.version, 4)
    assert.equal(parseIp('::1')?.version, 6)
    assert.equal(parseIp('[2001:db8::1]:443')?.version, 6)
    assert.equal(parseIp('not-an-ip'), null)
  })

  it('matches CIDR ranges', () => {
    const cidr = parseCidr('10.0.0.0/8')
    assert.ok(cidr)
    assert.ok(ipInCidr(parseIp('10.20.30.40')!, cidr))
    assert.ok(!ipInCidr(parseIp('11.0.0.1')!, cidr))
  })

  it('rejects spoofed forwarding hops to the left of the trusted proxy', () => {
    const headers = new Headers({
      'x-forwarded-for': '1.2.3.4, 203.0.113.9, 10.0.0.5',
    })
    const result = resolveClientIp(headers, { trustProxy: true, trustedProxyCidrs: trusted })
    assert.equal(result.ip, '203.0.113.9')
    assert.equal(result.source, 'x-forwarded-for')
  })

  it('ignores forwarding headers when proxy trust is disabled', () => {
    const headers = new Headers({ 'x-forwarded-for': '203.0.113.9' })
    const result = resolveClientIp(headers, { trustProxy: false, trustedProxyCidrs: trusted })
    assert.equal(result.ip, 'unknown')
  })

  it('falls back to x-real-ip only for valid addresses', () => {
    const headers = new Headers({ 'x-real-ip': '198.51.100.7' })
    const result = resolveClientIp(headers, { trustProxy: true, trustedProxyCidrs: trusted })
    assert.equal(result.ip, '198.51.100.7')
  })

  it('hashes identifiers deterministically and irreversibly', async () => {
    const a = await hashIdentifier('user:one')
    const b = await hashIdentifier('user:one')
    assert.equal(a, b)
    assert.equal(a.length, 64)
    assert.ok(!a.includes('user:one'))
  })
})

describe('origin / CSRF verification', () => {
  it('rejects cross-site fetch metadata', () => {
    const req = new Request('http://localhost:3100/api/auth/login', {
      headers: { 'sec-fetch-site': 'cross-site', origin: 'https://evil.example' },
    })
    assert.equal(verifySameOrigin(req).ok, false)
  })

  it('rejects an unknown origin', () => {
    const req = new Request('http://localhost:3100/api/auth/login', {
      headers: { origin: 'https://evil.example' },
    })
    assert.equal(verifySameOrigin(req).ok, false)
  })

  it('accepts the request origin', () => {
    const req = new Request('http://localhost:3100/api/auth/login', {
      headers: { origin: 'http://localhost:3100' },
    })
    assert.equal(verifySameOrigin(req).ok, true)
  })

  it('rejects a null origin', () => {
    const req = new Request('http://localhost:3100/api/auth/login', {
      headers: { origin: 'null' },
    })
    assert.equal(verifySameOrigin(req).ok, false)
  })
})

describe('bounded request parsing', () => {
  it('rejects oversized bodies by content-length', async () => {
    const req = new Request('http://localhost/api/test', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'content-length': '999999' },
      body: '{}',
    })
    await assert.rejects(() => readJsonBody(req, { maxBytes: 1024 }), PayloadTooLargeError)
  })

  it('rejects non-JSON content types', async () => {
    const req = new Request('http://localhost/api/test', {
      method: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: '{}',
    })
    await assert.rejects(() => readJsonBody(req), UnsupportedMediaTypeError)
  })

  it('enforces pagination caps', () => {
    const params = new URLSearchParams({ limit: '100000', offset: '-5' })
    assert.deepEqual(getPageParams(params, { maxLimit: 100 }), { limit: 100, offset: 0 })
    assert.equal(getBoundedInt(params, 'limit', 40, 1, 100), 100)
  })
})

describe('rate limiting', () => {
  beforeEach(() => resetMemoryRateLimits())

  it('allows requests under the limit and then blocks', async () => {
    for (let i = 0; i < 3; i += 1) {
      const decision = await rateLimit('unit-key', 3, 60_000)
      assert.equal(decision.allowed, true)
      assert.equal(decision.remaining, 2 - i)
    }
    const blocked = await rateLimit('unit-key', 3, 60_000)
    assert.equal(blocked.allowed, false)
    assert.ok(blocked.retryAfterSec >= 1)
  })

  it('isolates buckets by key', async () => {
    assert.equal((await rateLimit('a', 1, 60_000)).allowed, true)
    assert.equal((await rateLimit('b', 1, 60_000)).allowed, true)
    assert.equal((await rateLimit('a', 1, 60_000)).allowed, false)
  })

  it('enforces every bucket of a named policy', async () => {
    // api.read.ip allows 600 per minute; exhaust it and confirm denial.
    const limit = RATE_LIMIT_POLICIES['api.read.ip'].buckets[0]!.limit
    for (let i = 0; i < limit; i += 1) {
      const decision = await enforcePolicy('api.read.ip', { ip: '203.0.113.50' })
      assert.equal(decision.allowed, true, `request ${i} should be allowed`)
    }
    const denied = await enforcePolicy('api.read.ip', { ip: '203.0.113.50' })
    assert.equal(denied.allowed, false)
    assert.equal(denied.reason, 'limit')
  })

  it('emits standard rate-limit response metadata', async () => {
    const decision = await rateLimit('headers-key', 1, 60_000)
    const headers = rateLimitHeaders(decision)
    assert.equal(headers['RateLimit-Limit'], '1')
    assert.equal(headers['RateLimit-Remaining'], '0')
    assert.ok(headers['Retry-After'])
  })
})

describe('password hashing', () => {
  it('round-trips an async scrypt hash', async () => {
    const hash = await hashPasswordAsync('correct-horse-battery')
    assert.match(hash, /^scrypt\$32768\$8\$1\$/)
    assert.equal(await verifyPasswordAsync('correct-horse-battery', hash), true)
    assert.equal(await verifyPasswordAsync('wrong-password', hash), false)
  })

  it('rejects malformed and legacy hashes', async () => {
    assert.equal(await verifyPasswordAsync('anything', null), false)
    assert.equal(await verifyPasswordAsync('anything', 'plain-text-hash'), false)
  })

  it('flags weak hashes for rehashing', async () => {
    assert.equal(passwordNeedsRehash(null), true)
    assert.equal(passwordNeedsRehash(await hashPasswordAsync('a-long-enough-password')), false)
  })

  it('enforces the password policy', () => {
    assert.deepEqual(passwordIssues('short1'), ['at least 12 characters'])
    assert.ok(passwordIssues('password1234').includes('not a common password'))
    assert.deepEqual(passwordIssues('a-very-long-passw0rd'), [])
  })
})

describe('security headers', () => {
  it('builds a nonce-based CSP without script unsafe-inline', () => {
    const csp = buildContentSecurityPolicy({ nonce: 'abc123', dev: false })
    assert.match(csp, /script-src 'self' 'nonce-abc123' 'strict-dynamic'/)
    assert.ok(!/script-src[^;]*'unsafe-inline'/.test(csp))
    assert.match(csp, /frame-ancestors 'none'/)
    assert.match(csp, /upgrade-insecure-requests/)
  })

  it('adds the baseline hardening headers', () => {
    const headers = securityHeaders({ dev: false })
    assert.equal(headers['X-Content-Type-Options'], 'nosniff')
    assert.equal(headers['X-Frame-Options'], 'DENY')
    assert.match(headers['Strict-Transport-Security']!, /max-age=/)
  })
})
