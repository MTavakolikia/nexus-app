import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { authGate, isSameOrigin } from '@/lib/api-auth'
import { sessionToUserDTO } from '@/lib/session'
import { enforcePolicy, rateLimitResponse } from '@/lib/security/rate-limit'
import { parseJsonBody } from '@/lib/security/http'

export const dynamic = 'force-dynamic'

const Schema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(80, 'Name is too long').optional(),
  title: z.string().trim().min(2, 'Enter your title').max(80, 'Title is too long').optional(),
})

export async function PATCH(req: Request) {
  if (!isSameOrigin(req)) {
    return NextResponse.json(
      { error: 'Invalid origin' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  const auth = await authGate()
  if (!auth.ok) return auth.response

  const limit = await enforcePolicy('auth.profile.user', { user: auth.session.id })
  if (!limit.allowed) return rateLimitResponse(limit)

  const parsed = await parseJsonBody(req, Schema)
  if (!parsed.ok) {
    const issues = parsed.response
    return issues
  }

  const user = await db.user.update({
    where: { id: auth.session.id },
    data: {
      ...(parsed.data.name ? { name: parsed.data.name } : {}),
      ...(parsed.data.title ? { title: parsed.data.title } : {}),
    },
  })

  return NextResponse.json(
    { ok: true, session: sessionToUserDTO(user) },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
