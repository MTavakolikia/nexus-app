import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authGate } from '@/lib/api-auth'
import { enforcePolicy, rateLimitResponse } from '@/lib/security/rate-limit'
import { handleApiError } from '@/lib/security/http'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const auth = await authGate('audit.read')
    if (!auth.ok) return auth.response

    const limit = await enforcePolicy('api.read.user', { user: auth.session.id })
    if (!limit.allowed) return rateLimitResponse(limit)

    const action = (req.nextUrl.searchParams.get('action') ?? '').slice(0, 120)
    const logs = await db.auditLog.findMany({
      where: action ? { action: { contains: action } } : {},
      orderBy: { at: 'desc' }, take: 60,
    })
    return NextResponse.json({
      logs: logs.map((l) => ({ id: l.id, userName: l.userName, action: l.action, targetType: l.targetType, targetId: l.targetId, detail: l.detail, at: l.at.toISOString() })),
    }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    return handleApiError(error, req)
  }
}
