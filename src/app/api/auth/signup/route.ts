import { NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { db } from '@/lib/db'
import { hashPasswordAsync } from '@/lib/password'
import { signupSchema } from '@/lib/auth-schemas'
import { createSession, issueAuthToken } from '@/lib/session'
import { sendAuthEmail } from '@/lib/mailer'
import { clientIp, isSameOrigin } from '@/lib/api-auth'
import { enforcePolicy, rateLimitResponse } from '@/lib/security/rate-limit'
import { getRequestId, parseJsonBody } from '@/lib/security/http'
import { hashIdentifier } from '@/lib/security/ip'
import { securityWarn } from '@/lib/security/log'

export const dynamic = 'force-dynamic'

const AVATAR_COLORS = ['#14b8a6', '#0ea5e9', '#8b5cf6', '#f59e0b', '#ec4899', '#22c55e']

const GENERIC_SIGNUP_RESPONSE = {
  ok: true,
  message: 'Account created. Check your inbox for the next step.',
} as const

export async function POST(req: Request) {
  const requestId = getRequestId(req)
  const ip = clientIp(req)

  if (!isSameOrigin(req)) {
    return NextResponse.json(
      { error: 'Invalid origin' },
      { status: 403, headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' } },
    )
  }

  const limit = await enforcePolicy('auth.signup.ip', { ip })
  if (!limit.allowed) {
    securityWarn({ event: 'auth.signup.rate_limited', requestId, route: '/api/auth/signup', ip, outcome: 'denied', reason: limit.reason })
    return rateLimitResponse(limit, 'Too many sign-up attempts. Try again later.')
  }

  const parsed = await parseJsonBody(req, signupSchema)
  if (!parsed.ok) return parsed.response
  const { name, email, password } = parsed.data

  const org = await db.organization.findUnique({ where: { slug: 'acme' } })
  if (!org) {
    return NextResponse.json(
      { error: 'Workspace not initialised. Run `npm run db:seed` and try again.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  const existing = await db.user.findUnique({ where: { email } })
  if (existing) {
    // Enumeration-resistant: hash the supplied password anyway so the response
    // time matches a successful signup, and return the same shape. We never
    // reveal whether the address is registered.
    await hashPasswordAsync(password)
    securityWarn({
      event: 'auth.signup.duplicate',
      requestId,
      route: '/api/auth/signup',
      ip,
      outcome: 'denied',
      account: (await hashIdentifier(email)).slice(0, 16),
    })
    return NextResponse.json(GENERIC_SIGNUP_RESPONSE, {
      status: 201,
      headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' },
    })
  }

  const team = await db.team.findFirst({ where: { orgId: org.id }, orderBy: { name: 'asc' } })

  try {
    const passwordHash = await hashPasswordAsync(password)
    const user = await db.user.create({
      data: {
        name,
        email,
        title: 'Engineer',
        role: 'DEVELOPER',
        avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
        orgId: org.id,
        passwordHash,
      },
    })

    if (team) {
      await db.membership.create({ data: { userId: user.id, teamId: team.id, role: 'member' } }).catch(() => {})
    }

    await db.notification.create({
      data: {
        userId: user.id,
        type: 'system',
        title: 'Welcome to NEXUS',
        body: 'Your workspace is ready. Start with the overview, then open the AI assistant.',
        viewKey: 'view:overview',
      },
    }).catch(() => {})

    await db.auditLog.create({
      data: {
        orgId: org.id, userId: user.id, userName: user.name,
        action: 'auth.signup', targetType: 'user', targetId: user.id,
        detail: `Account created for ${user.email}`,
      },
    }).catch(() => {})

    const verifyToken = await issueAuthToken(user.id, 'EMAIL_VERIFY', 24 * 3600_000)
    const origin = new URL(req.url).origin
    const verifyUrl = `${origin}/verify-email?token=${encodeURIComponent(verifyToken)}`
    const mail = await sendAuthEmail({
      to: user.email,
      subject: 'Verify your NEXUS email',
      url: verifyUrl,
      kind: 'verify-email',
    })

    await createSession(user.id, {
      remember: true,
      userAgent: req.headers.get('user-agent'),
      ip,
    })

    return NextResponse.json({
      ...GENERIC_SIGNUP_RESPONSE,
      verifyUrl: mail.previewUrl,
    }, {
      status: 201,
      headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' },
    })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      // Race between the existence check and insert: same generic response.
      return NextResponse.json(GENERIC_SIGNUP_RESPONSE, {
        status: 201,
        headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' },
      })
    }
    throw error
  }
}
