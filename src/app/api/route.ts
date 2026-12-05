import { NextResponse } from 'next/server'
import { getSession } from '@/lib/session'

export const dynamic = 'force-dynamic'

/**
 * Lightweight liveness probe. Intentionally public and free of customer data so
 * uptime monitors can reach it without credentials.
 */
export async function GET() {
  const session = await getSession()
  return NextResponse.json({
    status: 'ok',
    service: 'nexus',
    authenticated: Boolean(session),
    time: new Date().toISOString(),
  })
}
