import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authGate, clientIp } from '@/lib/api-auth'
import type { LogDTO } from '@/lib/types'
import { enforcePolicy, rateLimitResponse } from '@/lib/security/rate-limit'
import { getBoundedInt } from '@/lib/security/http'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const auth = await authGate()
  if (!auth.ok) return auth.response

  const limit = await enforcePolicy('api.read.user', { user: auth.session.id, ip: clientIp(req) })
  if (!limit.allowed) return rateLimitResponse(limit)

  const sp = req.nextUrl.searchParams
  const service = (sp.get('service') ?? '').slice(0, 80)
  const level = (sp.get('level') ?? '').slice(0, 16)
  const q = sp.get('q')?.toLowerCase().slice(0, 120) ?? ''
  const hours = getBoundedInt(sp, 'hours', 24, 1, 168)
  const requestId = (sp.get('requestId') ?? '').slice(0, 120)

  const logs = await db.logEntry.findMany({
    where: {
      ts: { gte: new Date(Date.now() - hours * 3600_000) },
      ...(service ? { service: { slug: service } } : {}),
      ...(level ? { level } : {}),
      ...(requestId ? { requestId } : {}),
    },
    orderBy: { ts: 'desc' }, take: 300,
    include: { service: { select: { name: true } } },
  })

  const list: LogDTO[] = logs
    .filter((l) => (q ? `${l.message} ${l.requestId ?? ''} ${l.service.name}`.toLowerCase().includes(q) : true))
    .map((l) => ({
      id: l.id, ts: l.ts.toISOString(), level: l.level, message: l.message,
      serviceSlug: l.service.name, envName: l.envName, requestId: l.requestId, traceId: l.traceId,
    }))
  return NextResponse.json({ logs: list, total: list.length })
}
