import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { hashPassword, verifyPassword } from '@/lib/password'
import { loginSchema } from '@/lib/auth-schemas'
import { createSession, sessionToUserDTO } from '@/lib/session'
import { clientIp, isSameOrigin } from '@/lib/api-auth'
import { rateLimit } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

// Constant dummy hash keeps the failure path close to the success path timing.
const DUMMY_HASH = hashPassword('timing-equalisation-only')

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })

  const ip = clientIp(req)
  const ipLimit = rateLimit(`login-ip:${ip}`, 40, 15 * 60_000)
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many attempts from this network. Try again shortly.' },
      { status: 429, headers: { 'Retry-After': String(ipLimit.retryAfterSec) } },
    )
  }

  const parsed = loginSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Enter a valid email and password.' }, { status: 400 })
  }
  const { email, password, remember } = parsed.data

  const accountLimit = rateLimit(`login-account:${email}`, 10, 15 * 60_000)
  if (!accountLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many attempts for this account. Try again in a few minutes.' },
      { status: 429, headers: { 'Retry-After': String(accountLimit.retryAfterSec) } },
    )
  }

  const user = await db.user.findUnique({ where: { email } })
  const valid = verifyPassword(password, user?.passwordHash ?? DUMMY_HASH)
  if (!user || !user.passwordHash || !valid) {
    return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 })
  }

  await createSession(user.id, {
    remember,
    userAgent: req.headers.get('user-agent'),
    ip,
  })

  return NextResponse.json({ ok: true, session: sessionToUserDTO(user) })
}
