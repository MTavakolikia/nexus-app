import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { hashPassword, passwordIssues, verifyPassword } from '@/lib/password'
import { authGate, clientIp, isSameOrigin } from '@/lib/api-auth'
import { createSession, destroyAllSessions } from '@/lib/session'
import { rateLimit } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

const Schema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password').max(128),
  newPassword: z.string().min(8, 'Use at least 8 characters').max(128),
})

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })

  const auth = await authGate()
  if (!auth.ok) return auth.response

  const limit = rateLimit(`change-password:${auth.session.id}`, 6, 60 * 60_000)
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many attempts. Try again later.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } },
    )
  }

  const parsed = Schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Check the password fields and try again.' }, { status: 400 })
  }

  const issues = passwordIssues(parsed.data.newPassword)
  if (issues.length) {
    return NextResponse.json({ error: `Password needs ${issues.join(', ')}.` }, { status: 400 })
  }
  if (parsed.data.newPassword === parsed.data.currentPassword) {
    return NextResponse.json({ error: 'Choose a password you have not used here before.' }, { status: 400 })
  }

  const user = await db.user.findUnique({ where: { id: auth.session.id } })
  if (!user?.passwordHash || !verifyPassword(parsed.data.currentPassword, user.passwordHash)) {
    return NextResponse.json({ error: 'Your current password is incorrect.' }, { status: 401 })
  }

  await db.user.update({
    where: { id: user.id },
    data: { passwordHash: hashPassword(parsed.data.newPassword) },
  })

  // Rotate sessions: sign out everywhere, then issue a fresh session for this browser.
  await destroyAllSessions(user.id)
  await createSession(user.id, { remember: true, userAgent: req.headers.get('user-agent'), ip: clientIp(req) })

  await db.auditLog.create({
    data: {
      orgId: user.orgId, userId: user.id, userName: user.name,
      action: 'auth.password_changed', targetType: 'user', targetId: user.id,
      detail: 'Password changed and all other sessions revoked.',
    },
  }).catch(() => {})

  return NextResponse.json({ ok: true })
}
