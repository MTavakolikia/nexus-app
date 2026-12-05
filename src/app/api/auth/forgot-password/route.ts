import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { forgotPasswordSchema } from '@/lib/auth-schemas'
import { issueAuthToken } from '@/lib/session'
import { sendAuthEmail } from '@/lib/mailer'
import { clientIp, isSameOrigin } from '@/lib/api-auth'
import { rateLimit } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })

  const ip = clientIp(req)
  const ipLimit = rateLimit(`forgot-ip:${ip}`, 10, 15 * 60_000)
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Try again later.' },
      { status: 429, headers: { 'Retry-After': String(ipLimit.retryAfterSec) } },
    )
  }

  const parsed = forgotPasswordSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 })
  }
  const { email } = parsed.data

  const accountLimit = rateLimit(`forgot-account:${email}`, 4, 15 * 60_000)
  if (!accountLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many reset requests for this account. Try again later.' },
      { status: 429, headers: { 'Retry-After': String(accountLimit.retryAfterSec) } },
    )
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
  })
}
