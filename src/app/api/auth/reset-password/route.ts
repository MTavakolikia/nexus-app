import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { hashPassword } from '@/lib/password'
import { resetPasswordSchema } from '@/lib/auth-schemas'
import { consumeAuthToken, destroyAllSessions } from '@/lib/session'
import { clientIp, isSameOrigin } from '@/lib/api-auth'
import { rateLimit } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })

  const limit = rateLimit(`reset:${clientIp(req)}`, 12, 60 * 60_000)
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many attempts. Try again later.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } },
    )
  }

  const parsed = resetPasswordSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    const issues = parsed.error.flatten().fieldErrors
    return NextResponse.json({ error: issues.password?.[0] ?? 'Invalid reset request.' }, { status: 400 })
  }

  const userId = await consumeAuthToken(parsed.data.token, 'PASSWORD_RESET')
  if (!userId) {
    return NextResponse.json({ error: 'This reset link is invalid or has expired. Request a new one.' }, { status: 400 })
  }

  await db.user.update({
    where: { id: userId },
    data: {
      passwordHash: hashPassword(parsed.data.password),
      // Completing a reset proves control of the mailbox.
      emailVerifiedAt: new Date(),
    },
  })
  await destroyAllSessions(userId)
  await db.authToken.updateMany({
    where: { userId, type: 'PASSWORD_RESET', usedAt: null },
    data: { usedAt: new Date() },
  }).catch(() => {})

  return NextResponse.json({ ok: true })
}
