import { NextResponse } from 'next/server'
import { destroySession } from '@/lib/session'
import { isSameOrigin } from '@/lib/api-auth'
import { getRequestId } from '@/lib/security/http'
import { securityInfo } from '@/lib/security/log'
import { clientIp } from '@/lib/api-auth'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const requestId = getRequestId(req)

  if (!isSameOrigin(req)) {
    return NextResponse.json(
      { error: 'Invalid origin' },
      { status: 403, headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' } },
    )
  }

  await destroySession()
  securityInfo({
    event: 'auth.logout',
    requestId,
    route: '/api/auth/logout',
    ip: clientIp(req),
    outcome: 'allowed',
  })
  return NextResponse.json(
    { ok: true },
    { headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' } },
  )
}
