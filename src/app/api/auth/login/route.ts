import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { hashPasswordAsync, passwordNeedsRehash, verifyPasswordAsync } from '@/lib/password'
import { loginSchema } from '@/lib/auth-schemas'
import { createSession, sessionToUserDTO } from '@/lib/session'
import { clientIp, isSameOrigin } from '@/lib/api-auth'
import { enforcePolicy, rateLimitResponse } from '@/lib/security/rate-limit'
import { getRequestId, parseJsonBody } from '@/lib/security/http'
import { hashIdentifier } from '@/lib/security/ip'
import { securityInfo, securityWarn } from '@/lib/security/log'

export const dynamic = 'force-dynamic'

// A real scrypt hash keeps the failure path close to the success path timing.
const DUMMY_HASH =
  'scrypt$32768$8$1$MxCrszQK-6HSXDSniwrY0Q$U1A8nVXS2lKVhafEN1Q2g7FGYVdrxvH6tPfoG9b1xb8HV1kH_uaBwQSPnNHUqqyjSyr1VfBFLSMonURu2tq6ew'

export async function POST(req: Request) {
  const requestId = getRequestId(req)
  const ip = clientIp(req)

  if (!isSameOrigin(req)) {
    return NextResponse.json(
      { error: 'Invalid origin' },
      { status: 403, headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' } },
    )
  }

  const ipLimit = await enforcePolicy('auth.login.ip', { ip })
  if (!ipLimit.allowed) {
    securityWarn({ event: 'auth.login.rate_limited', requestId, route: '/api/auth/login', ip, outcome: 'denied', reason: ipLimit.reason })
    return rateLimitResponse(ipLimit, 'Too many attempts from this network. Try again shortly.')
  }

  const parsed = await parseJsonBody(req, loginSchema)
  if (!parsed.ok) return parsed.response
  const { email, password, remember } = parsed.data

  const accountLimit = await enforcePolicy('auth.login.account', { account: email })
  if (!accountLimit.allowed) {
    securityWarn({ event: 'auth.login.account_rate_limited', requestId, route: '/api/auth/login', ip, outcome: 'denied', reason: accountLimit.reason })
    return rateLimitResponse(accountLimit, 'Too many attempts for this account. Try again in a few minutes.')
  }

  const user = await db.user.findUnique({ where: { email } })
  const valid = await verifyPasswordAsync(password, user?.passwordHash ?? DUMMY_HASH)

  if (!user || !user.passwordHash || !valid) {
    const accountHash = (await hashIdentifier(email)).slice(0, 16)
    securityWarn({
      event: 'auth.login.failed',
      requestId,
      route: '/api/auth/login',
      ip,
      outcome: 'denied',
      reason: 'invalid credentials',
      account: accountHash,
    })
    return NextResponse.json(
      { error: 'Invalid email or password.' },
      { status: 401, headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' } },
    )
  }

  // Transparently upgrade hashes created with older/weaker parameters.
  if (passwordNeedsRehash(user.passwordHash)) {
    await db.user
      .update({ where: { id: user.id }, data: { passwordHash: await hashPasswordAsync(password) } })
      .catch(() => {})
  }

  await createSession(user.id, {
    remember,
    userAgent: req.headers.get('user-agent'),
    ip,
  })

  securityInfo({
    event: 'auth.login.success',
    requestId,
    route: '/api/auth/login',
    ip,
    userId: user.id,
    outcome: 'allowed',
  })

  return NextResponse.json(
    { ok: true, session: sessionToUserDTO(user) },
    { headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' } },
  )
}
