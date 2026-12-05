import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyEmailSchema } from '@/lib/auth-schemas'
import { consumeAuthToken } from '@/lib/session'
import { clientIp, isSameOrigin } from '@/lib/api-auth'
import { rateLimit } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })

  const limit = rateLimit(`verify:${clientIp(req)}`, 20, 60 * 60_000)
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429 })
  }

  const parsed = verifyEmailSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'This verification link is invalid.' }, { status: 400 })
  }

  const userId = await consumeAuthToken(parsed.data.token, 'EMAIL_VERIFY')
  if (!userId) {
    return NextResponse.json({ error: 'This verification link is invalid or has expired.' }, { status: 400 })
  }

  await db.user.update({ where: { id: userId }, data: { emailVerifiedAt: new Date() } })
  return NextResponse.json({ ok: true })
}
