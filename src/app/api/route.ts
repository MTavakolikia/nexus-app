import { NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { clientIp } from '@/lib/api-auth'
import { enforcePolicy, rateLimitResponse } from '@/lib/security/rate-limit'

export const dynamic = 'force-dynamic'

/**
 * Lightweight liveness probe. Intentionally public and free of customer data so
 * uptime monitors can reach it without credentials. It is rate limited per IP
 * but fails open: a monitoring probe must not be blocked by a Redis outage.
 */
export async function GET(req: Request) {
  const limit = await enforcePolicy('api.read.ip', { ip: clientIp(req) })
  if (!limit.allowed) return rateLimitResponse(limit)

  const session = await getSession()
  return NextResponse.json(
    {
      status: 'ok',
      service: 'nexus',
      authenticated: Boolean(session),
      time: new Date().toISOString(),
    },
    { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } },
  )
}
