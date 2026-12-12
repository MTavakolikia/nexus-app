import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { hashPasswordAsync, passwordIssues, verifyPasswordAsync } from '@/lib/password'
import { clientIp, isSameOrigin, authGate, requestContext } from '@/lib/api-auth'
import { createSession, destroyAllSessions } from '@/lib/session'
import { enforcePolicy, rateLimitResponse } from '@/lib/security/rate-limit'
import { parseJsonBody } from '@/lib/security/http'
import { securityInfo, securityWarn } from '@/lib/security/log'

export const dynamic = 'force-dynamic'

const Schema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password').max(128),
  newPassword: z.string().min(12, 'Use at least 12 characters').max(128),
})

export async function POST(req: Request) {
  const { requestId, ip } = requestContext(req)

  if (!isSameOrigin(req)) {
    return NextResponse.json(
      { error: 'Invalid origin' },
      { status: 403, headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' } },
    )
  }

  const auth = await authGate()
  if (!auth.ok) return auth.response

  const limit = await enforcePolicy('auth.change-password.user', { user: auth.session.id })
  if (!limit.allowed) {
    return rateLimitResponse(limit, 'Too many attempts. Try again later.')
  }

  const parsed = await parseJsonBody(req, Schema)
  if (!parsed.ok) {
    return NextResponse.json(
      { error: 'Check the password fields and try again.' },
      { status: 400, headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' } },
    )
  }

  const issues = passwordIssues(parsed.data.newPassword)
  if (issues.length) {
    return NextResponse.json(
      { error: `Password needs ${issues.join(', ')}.` },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    )
  }
  if (parsed.data.newPassword === parsed.data.currentPassword) {
    return NextResponse.json(
      { error: 'Choose a password you have not used here before.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  const user = await db.user.findUnique({ where: { id: auth.session.id } })
  if (!user?.passwordHash || !(await verifyPasswordAsync(parsed.data.currentPassword, user.passwordHash))) {
    securityWarn({
      event: 'auth.change_password.failed',
      requestId,
      route: '/api/auth/change-password',
      ip,
      userId: auth.session.id,
      outcome: 'denied',
      reason: 'current password incorrect',
    })
    return NextResponse.json(
      { error: 'Your current password is incorrect.' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  await db.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPasswordAsync(parsed.data.newPassword) },
  })

  // Rotate sessions: sign out everywhere, then issue a fresh session for this browser.
  await destroyAllSessions(user.id)
  await createSession(user.id, { remember: true, userAgent: req.headers.get('user-agent'), ip })

  await db.auditLog.create({
    data: {
      orgId: user.orgId, userId: user.id, userName: user.name,
      action: 'auth.password_changed', targetType: 'user', targetId: user.id,
      detail: 'Password changed and all other sessions revoked.',
    },
  }).catch(() => {})

  securityInfo({
    event: 'auth.change_password.completed',
    requestId,
    route: '/api/auth/change-password',
    ip,
    userId: user.id,
    outcome: 'allowed',
  })

  return NextResponse.json(
    { ok: true },
    { headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' } },
  )
}
