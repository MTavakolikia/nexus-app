import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authGate, isSameOrigin } from '@/lib/api-auth'
import { issueAuthToken } from '@/lib/session'
import { sendAuthEmail } from '@/lib/mailer'
import { rateLimit } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })

  const auth = await authGate()
  if (!auth.ok) return auth.response

  const limit = rateLimit(`resend-verify:${auth.session.id}`, 3, 60 * 60_000)
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many verification emails. Try again later.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } },
    )
  }

  const user = await db.user.findUnique({ where: { id: auth.session.id } })
  if (!user) return NextResponse.json({ error: 'Account not found' }, { status: 404 })
  if (user.emailVerifiedAt) return NextResponse.json({ ok: true, alreadyVerified: true })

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

  return NextResponse.json({ ok: true, previewUrl: mail.previewUrl })
}
