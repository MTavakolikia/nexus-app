import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authGate } from '@/lib/api-auth'
import { parseJson } from '@/server/queries'
import { enforcePolicy, rateLimitResponse } from '@/lib/security/rate-limit'

export const dynamic = 'force-dynamic'

export async function GET(req: import('next/server').NextRequest) {
  const auth = await authGate()
  if (!auth.ok) return auth.response

  const limit = await enforcePolicy('api.read.user', { user: auth.session.id })
  if (!limit.allowed) return rateLimitResponse(limit)

  const type = (req.nextUrl.searchParams.get('type') ?? '').slice(0, 64)
  const docs = await db.document.findMany({
    where: type ? { type } : {},
    orderBy: { title: 'asc' },
    take: 500,
  })
  return NextResponse.json({
    docs: docs.map((d) => ({
      id: d.id, title: d.title, type: d.type, ref: d.ref, content: d.content,
      tags: parseJson<string[]>(d.tags, []), updatedAt: d.updatedAt.toISOString(),
    })),
  }, { headers: { 'Cache-Control': 'no-store' } })
}
