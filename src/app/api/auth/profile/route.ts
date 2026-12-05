import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'
import { authGate, isSameOrigin } from '@/lib/api-auth'
import { sessionToUserDTO } from '@/lib/session'

export const dynamic = 'force-dynamic'

const Schema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(80, 'Name is too long').optional(),
  title: z.string().trim().min(2, 'Enter your title').max(80, 'Title is too long').optional(),
})

export async function PATCH(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
  const auth = await authGate()
  if (!auth.ok) return auth.response

  const parsed = Schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    const issues = parsed.error.flatten().fieldErrors
    return NextResponse.json(
      { error: issues.name?.[0] ?? issues.title?.[0] ?? 'Invalid profile details.' },
      { status: 400 },
    )
  }

  const user = await db.user.update({
    where: { id: auth.session.id },
    data: {
      ...(parsed.data.name ? { name: parsed.data.name } : {}),
      ...(parsed.data.title ? { title: parsed.data.title } : {}),
    },
  })

  return NextResponse.json({ ok: true, session: sessionToUserDTO(user) })
}
