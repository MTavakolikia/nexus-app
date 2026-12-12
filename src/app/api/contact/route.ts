import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { contactSchema } from '@/lib/auth-schemas'
import { clientIp, isSameOrigin } from '@/lib/api-auth'
import { enforcePolicy, rateLimitResponse } from '@/lib/security/rate-limit'
import { getRequestId, parseJsonBody } from '@/lib/security/http'
import { securityInfo } from '@/lib/security/log'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const requestId = getRequestId(req)
  const ip = clientIp(req)

  if (!isSameOrigin(req)) {
    return NextResponse.json(
      { error: 'Invalid origin' },
      { status: 403, headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' } },
    )
  }

  const limit = await enforcePolicy('contact.ip', { ip })
  if (!limit.allowed) {
    return rateLimitResponse(limit, 'Too many messages sent. Try again later.')
  }

  const parsed = await parseJsonBody(req, contactSchema, { maxBytes: 32 * 1024 })
  if (!parsed.ok) return parsed.response

  // Honeypot: real people never fill this hidden field.
  if (parsed.data.website) {
    return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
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

  // Never log the sender's email address or message body.
  securityInfo({
    event: 'contact.message.received',
    requestId,
    route: '/api/contact',
    ip,
    outcome: 'allowed',
    topic: parsed.data.topic,
  })

  return NextResponse.json(
    { ok: true },
    { headers: { 'X-Request-Id': requestId, 'Cache-Control': 'no-store' } },
  )
}
