import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { contactSchema } from '@/lib/auth-schemas'
import { clientIp, isSameOrigin } from '@/lib/api-auth'
import { rateLimit } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })

  const ip = clientIp(req)
  const limit = rateLimit(`contact:${ip}`, 5, 60 * 60_000)
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many messages sent. Try again later.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } },
    )
  }

  const parsed = contactSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Please check the form fields.', issues: parsed.error.flatten().fieldErrors }, { status: 400 })
  }

  // Honeypot: real people never fill this hidden field.
  if (parsed.data.website) {
    return NextResponse.json({ ok: true })
  }

  await db.contactMessage.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      company: parsed.data.company || null,
      topic: parsed.data.topic,
      message: parsed.data.message,
      ip,
    },
  })

  console.info(`[nexus:contact] ${parsed.data.email} :: ${parsed.data.topic}`)

  return NextResponse.json({ ok: true })
}
