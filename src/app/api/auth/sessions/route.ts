import { NextResponse } from 'next/server'
import { authGate, isSameOrigin } from '@/lib/api-auth'
import { destroyAllSessions, destroySession, listSessions, revokeSession } from '@/lib/session'

export const dynamic = 'force-dynamic'

export async function GET() {
  const auth = await authGate()
  if (!auth.ok) return auth.response
  const sessions = await listSessions(auth.session.id)
  return NextResponse.json({ sessions })
}

export async function DELETE(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
  const auth = await authGate()
  if (!auth.ok) return auth.response

  const url = new URL(req.url)

  // Sign out of every device.
  if (url.searchParams.get('all') === '1') {
    await destroyAllSessions(auth.session.id)
    await destroySession()
    return NextResponse.json({ ok: true, all: true })
  }

  const id = url.searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Session id required' }, { status: 400 })
  const revoked = await revokeSession(auth.session.id, id)
  if (!revoked) return NextResponse.json({ error: 'Session not found' }, { status: 404 })
  return NextResponse.json({ ok: true })
}
