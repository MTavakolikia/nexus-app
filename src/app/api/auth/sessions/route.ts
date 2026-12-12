import { NextResponse } from 'next/server'
import { authGate, isSameOrigin } from '@/lib/api-auth'
import { destroyAllSessions, destroySession, listSessions, revokeSession } from '@/lib/session'
import { enforcePolicy, rateLimitResponse } from '@/lib/security/rate-limit'

export const dynamic = 'force-dynamic'

export async function GET() {
  const auth = await authGate()
  if (!auth.ok) return auth.response
  const sessions = await listSessions(auth.session.id)
  return NextResponse.json({ sessions }, { headers: { 'Cache-Control': 'no-store' } })
}

export async function DELETE(req: Request) {
  if (!isSameOrigin(req)) {
    return NextResponse.json(
      { error: 'Invalid origin' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  const auth = await authGate()
  if (!auth.ok) return auth.response

  const limit = await enforcePolicy('auth.sessions.user', { user: auth.session.id })
  if (!limit.allowed) return rateLimitResponse(limit)

  const url = new URL(req.url)

  // Sign out of every device.
  if (url.searchParams.get('all') === '1') {
    await destroyAllSessions(auth.session.id)
    await destroySession()
    return NextResponse.json({ ok: true, all: true }, { headers: { 'Cache-Control': 'no-store' } })
  }

  const id = url.searchParams.get('id')
  if (!id || id.length > 64) {
    return NextResponse.json({ error: 'Session id required' }, { status: 400 })
  }
  const revoked = await revokeSession(auth.session.id, id)
  if (!revoked) return NextResponse.json({ error: 'Session not found' }, { status: 404 })
  return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
}
