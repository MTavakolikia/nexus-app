import { NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { db } from '@/lib/db'
import { hashPassword } from '@/lib/password'
import { signupSchema } from '@/lib/auth-schemas'
import { createSession, issueAuthToken } from '@/lib/session'
import { sendAuthEmail } from '@/lib/mailer'
import { clientIp, isSameOrigin } from '@/lib/api-auth'
import { rateLimit } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

const AVATAR_COLORS = ['#14b8a6', '#0ea5e9', '#8b5cf6', '#f59e0b', '#ec4899', '#22c55e']

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })

  const ip = clientIp(req)
  const limit = rateLimit(`signup:${ip}`, 8, 60 * 60_000)
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many sign-up attempts. Try again later.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } },
    )
  }

  const parsed = signupSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid payload', issues: parsed.error.flatten().fieldErrors }, { status: 400 })
  }
  const { name, email, password } = parsed.data

  // The demo workspace ships with seeded services/deployments. New accounts
  // join it as a developer so the product is immediately usable.
  const org = await db.organization.findUnique({ where: { slug: 'acme' } })
  if (!org) {
    return NextResponse.json(
      { error: 'Workspace not initialised. Run `npm run db:seed` and try again.' },
      { status: 503 },
    )
  }

  const existing = await db.user.findUnique({ where: { email } })
  if (existing) {
    return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 })
  }

  const team = await db.team.findFirst({ where: { orgId: org.id }, orderBy: { name: 'asc' } })

  try {
    const user = await db.user.create({
      data: {
        name,
        email,
        title: 'Engineer',
        role: 'DEVELOPER',
        avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
        orgId: org.id,
        passwordHash: hashPassword(password),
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
      ok: true,
      verifyUrl: mail.previewUrl,
      user: { id: user.id, name: user.name, email: user.email },
    }, { status: 201 })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 })
    }
    throw error
  }
}
