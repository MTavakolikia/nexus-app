import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { forgotPasswordSchema } from '@/lib/auth-schemas'
import { issueAuthToken } from '@/lib/session'
import { sendAuthEmail } from '@/lib/mailer'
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

  const ipLimit = await enforcePolicy('auth.forgot.ip', { ip })
  if (!ipLimit.allowed) {
    return rateLimitResponse(ipLimit, 'Too many requests. Try again later.')
  }

  const parsed = await parseJsonBody(req, forgotPasswordSchema)
  if (!parsed.ok) return parsed.response
  const { email } = parsed.data

  const accountLimit = await enforcePolicy('auth.forgot.account', { account: email })
  if (!accountLimit.allowed) {
    // Still generic: revealing "this account is throttled" would confirm it exists.
    securityInfo({ event: 'auth.forgot.account_throttled', requestId, route: '/api/auth/forgot-password', ip, outcome: 'denied' })
    return rateLimitResponse(accountLimit, 'Too many requests. Try again later.')
  }

  const user = await db.user.findUnique({ where: { email } })
  let previewUrl: string | undefined
  if (user) {
    // Invalidate older unused reset tokens before issuing a new one.
    await db.authToken.updateMany({
      where: { userId: user.id, type: 'PASSWORD_RESET', usedAt: null },
      data: { usedAt: new Date() },
    }).catch(() => {})

    const token = await issueAuthToken(user.id, 'PASSWORD_RESET', 60 * 60_000)
    const origin = new URL(req.url).origin
    const resetUrl = `${origin}/reset-password?token=${encodeURIComponent(token)}`
    const mail = await sendAuthEmail({
      to: user.email,
      subject: 'Reset your NEXUS password',
      url: resetUrl,
      kind: 'password-reset',
    })
    previewUrl = mail.previewUrl
  }

  // Always the same response shape to avoid account enumeration.
  return NextResponse.json({
    ok: true,
    message: 'If an account exists for that email, a reset link is on its way.',
    previewUrl,
  }, {
    headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' },
  })
}
