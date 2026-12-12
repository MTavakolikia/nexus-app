import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { hashPasswordAsync } from '@/lib/password'
import { resetPasswordSchema } from '@/lib/auth-schemas'
import { consumeAuthToken, destroyAllSessions } from '@/lib/session'
import { clientIp, isSameOrigin } from '@/lib/api-auth'
import { enforcePolicy, rateLimitResponse } from '@/lib/security/rate-limit'
import { getRequestId, parseJsonBody } from '@/lib/security/http'
import { securityInfo } from '@/lib/security/log'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const requestId = getRequestId(req)
  const ip = clientIp(req)

  if (!isSameOrigin(req)) {
    return NextResponse.json(
      { error: 'Invalid origin' },
      { status: 403, headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' } },
    )
  }

  const limit = await enforcePolicy('auth.reset.ip', { ip })
  if (!limit.allowed) {
    return rateLimitResponse(limit, 'Too many attempts. Try again later.')
  }

  const parsed = await parseJsonBody(req, resetPasswordSchema)
  if (!parsed.ok) return parsed.response

  const userId = await consumeAuthToken(parsed.data.token, 'PASSWORD_RESET')
  if (!userId) {
    return NextResponse.json(
      { error: 'This reset link is invalid or has expired. Request a new one.' },
      { status: 400, headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' } },
    )
  }

  await db.user.update({
    where: { id: userId },
    data: {
      passwordHash: await hashPasswordAsync(parsed.data.password),
      // Completing a reset proves control of the mailbox.
      emailVerifiedAt: new Date(),
    },
  })
  // Revoke every existing session: a reset must invalidate stolen cookies.
  await destroyAllSessions(userId)
  await db.authToken.updateMany({
    where: { userId, type: 'PASSWORD_RESET', usedAt: null },
    data: { usedAt: new Date() },
  }).catch(() => {})

  securityInfo({ event: 'auth.password_reset.completed', requestId, route: '/api/auth/reset-password', ip, userId, outcome: 'allowed' })

  return NextResponse.json(
    { ok: true },
    { headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' } },
  )
}
