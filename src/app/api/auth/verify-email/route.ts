import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyEmailSchema } from '@/lib/auth-schemas'
import { consumeAuthToken } from '@/lib/session'
import { clientIp, isSameOrigin } from '@/lib/api-auth'
import { enforcePolicy, rateLimitResponse } from '@/lib/security/rate-limit'
import { getRequestId, parseJsonBody } from '@/lib/security/http'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const requestId = getRequestId(req)
  const ip = clientIp(req)

  if (!isSameOrigin(req)) {
    return NextResponse.json(
      { error: 'Invalid origin' },
      { status: 403, headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' } },
    )
  }

  const limit = await enforcePolicy('auth.verify.ip', { ip })
  if (!limit.allowed) {
    return rateLimitResponse(limit, 'Too many attempts. Try again later.')
  }

  const parsed = await parseJsonBody(req, verifyEmailSchema)
  if (!parsed.ok) {
    return NextResponse.json(
      { error: 'This verification link is invalid.' },
      { status: 400, headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' } },
    )
  }

  const userId = await consumeAuthToken(parsed.data.token, 'EMAIL_VERIFY')
  if (!userId) {
    return NextResponse.json(
      { error: 'This verification link is invalid or has expired.' },
      { status: 400, headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' } },
    )
  }

  await db.user.update({ where: { id: userId }, data: { emailVerifiedAt: new Date() } })
  return NextResponse.json(
    { ok: true },
    { headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' } },
  )
}
