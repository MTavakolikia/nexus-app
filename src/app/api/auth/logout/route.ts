import { NextResponse } from 'next/server'
import { destroySession } from '@/lib/session'
import { isSameOrigin } from '@/lib/api-auth'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
  await destroySession()
  return NextResponse.json({ ok: true })
}
