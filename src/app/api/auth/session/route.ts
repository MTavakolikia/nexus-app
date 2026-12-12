import { NextResponse } from 'next/server'
import { clientIp } from '@/lib/api-auth'
import { getSession } from '@/lib/session'
import { enforcePolicy, rateLimitResponse } from '@/lib/security/rate-limit'

export const dynamic = 'force-dynamic'

/**
 * Public session probe used by the client to decide whether to hydrate the app.
 * It is rate limited but fails open (see policy), because a Redis outage must
 * not make the sign-in page unusable.
 */
export async function GET(req: Request) {
  const limit = await enforcePolicy('api.read.ip', { ip: clientIp(req) })
  if (!limit.allowed) return rateLimitResponse(limit)

  const session = await getSession()
  if (!session) {
    return NextResponse.json(
      { session: null },
      { status: 401, headers: { 'Cache-Control': 'no-store' } },
    )
  }
  return NextResponse.json({ session }, { headers: { 'Cache-Control': 'no-store' } })
}
