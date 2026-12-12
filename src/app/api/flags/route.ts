import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { authGate, clientIp } from '@/lib/api-auth'
import { parseJson } from '@/server/queries'
import type { FlagDTO } from '@/lib/types'
import { enforcePolicy, rateLimitResponse } from '@/lib/security/rate-limit'
import { getRequestId, handleApiError, parseJsonBody } from '@/lib/security/http'

export const dynamic = 'force-dynamic'

export async function GET() {
  const auth = await authGate()
  if (!auth.ok) return auth.response

  const limit = await enforcePolicy('api.read.user', { user: auth.session.id })
  if (!limit.allowed) return rateLimitResponse(limit)

  const flags = await db.featureFlag.findMany({
    orderBy: { key: 'asc' },
    include: { audits: { orderBy: { at: 'desc' }, take: 6 } },
  })
  const list: FlagDTO[] = flags.map((f) => ({
    id: f.id, key: f.key, name: f.name, description: f.description,
    enabled: f.enabled, envName: f.envName, rollout: f.rollout,
    rules: parseJson<FlagDTO['rules']>(f.rules, []),
    owner: f.ownerId, updatedAt: f.updatedAt.toISOString(),
    audits: f.audits.map((a) => ({ userName: a.userName, action: a.action, previousValue: a.previousValue, newValue: a.newValue, reason: a.reason, at: a.at.toISOString() })),
  }))
  return NextResponse.json({ flags: list }, { headers: { 'Cache-Control': 'no-store' } })
}

const PatchSchema = z.object({
  id: z.string().min(1).max(64),
  enabled: z.boolean().optional(),
  rollout: z.number().int().min(0).max(100).optional(),
  reason: z.string().max(300).optional(),
})

export async function PATCH(req: NextRequest) {
  try {
    const auth = await authGate('feature_flags.write')
    if (!auth.ok) return auth.response
    const session = auth.session

    const limit = await enforcePolicy('flags.write.user', { user: session.id, ip: clientIp(req) })
    if (!limit.allowed) return rateLimitResponse(limit)

    const parsed = await parseJsonBody(req, PatchSchema)
    if (!parsed.ok) return parsed.response
    const { id, ...changesInput } = parsed.data

    const flag = await db.featureFlag.findUnique({ where: { id } })
    if (!flag) return NextResponse.json({ error: 'Flag not found' }, { status: 404 })

    const changes: string[] = []
    const prev = { enabled: flag.enabled, rollout: flag.rollout }
    if (changesInput.enabled !== undefined && changesInput.enabled !== flag.enabled) {
      changes.push(`${flag.enabled ? 'enabled' : 'disabled'} → ${changesInput.enabled ? 'enabled' : 'disabled'}`)
    }
    if (changesInput.rollout !== undefined && changesInput.rollout !== flag.rollout) {
      changes.push(`rollout ${flag.rollout}% → ${changesInput.rollout}%`)
    }
    if (!changes.length) return NextResponse.json({ ok: true, unchanged: true })

    await db.featureFlag.update({
      where: { id },
      data: {
        ...(changesInput.enabled !== undefined ? { enabled: changesInput.enabled } : {}),
        ...(changesInput.rollout !== undefined ? { rollout: changesInput.rollout } : {}),
      },
    })
    await db.featureFlagAudit.create({
      data: {
        flagId: id, userId: session.id, userName: session.name,
        action: changesInput.enabled !== undefined ? 'toggle_changed' : 'rollout_changed',
        previousValue: `${prev.enabled ? 'on' : 'off'} @ ${prev.rollout}%`,
        newValue: `${changesInput.enabled ?? prev.enabled ? 'on' : 'off'} @ ${changesInput.rollout ?? prev.rollout}%`,
        reason: changesInput.reason ?? null,
      },
    })
    const org = await db.organization.findFirst()
    if (org) {
      await db.auditLog.create({
        data: { orgId: org.id, userId: session.id, userName: session.name, action: 'feature_flag.changed', targetType: 'feature_flag', targetId: flag.key, detail: changes.join(', ') },
      })
    }
    return NextResponse.json({ ok: true }, { headers: { 'X-Request-Id': getRequestId(req) } })
  } catch (error) {
    return handleApiError(error, req)
  }
}
