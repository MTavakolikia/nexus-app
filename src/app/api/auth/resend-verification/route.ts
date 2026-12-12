import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authGate, isSameOrigin } from '@/lib/api-auth'
import { issueAuthToken } from '@/lib/session'
import { sendAuthEmail } from '@/lib/mailer'
import { enforcePolicy, rateLimitResponse } from '@/lib/security/rate-limit'
import { getRequestId } from '@/lib/security/http'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const requestId = getRequestId(req)

  if (!isSameOrigin(req)) {
    return NextResponse.json(
      { error: 'Invalid origin' },
      { status: 403, headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' } },
    )
  }

  const auth = await authGate()
  if (!auth.ok) return auth.response

  const limit = await enforcePolicy('auth.resend-verification.user', { user: auth.session.id })
  if (!limit.allowed) {
    return rateLimitResponse(limit, 'Too many verification emails. Try again later.')
  }

  const user = await db.user.findUnique({ where: { id: auth.session.id } })
  if (!user) {
    return NextResponse.json(
      { error: 'Account not found' },
      { status: 404, headers: { 'Cache-Control': 'no-store' } },
    )
  }
  if (user.emailVerifiedAt) {
    return NextResponse.json(
      { ok: true, alreadyVerified: true },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  }

  await db.authToken.updateMany({
    where: { userId: user.id, type: 'EMAIL_VERIFY', usedAt: null },
    data: { usedAt: new Date() },
  }).catch(() => {})

  const token = await issueAuthToken(user.id, 'EMAIL_VERIFY', 24 * 3600_000)
  const origin = new URL(req.url).origin
  const verifyUrl = `${origin}/verify-email?token=${encodeURIComponent(token)}`
  const mail = await sendAuthEmail({
    to: user.email,
    subject: 'Verify your NEXUS email',
    url: verifyUrl,
    kind: 'verify-email',
  })

  return NextResponse.json(
    { ok: true, previewUrl: mail.previewUrl },
    { headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' } },
  )
}
