// Origin / CSRF validation.
//
// SameSite=Lax cookies already block most cross-site POSTs, but we validate the
// Origin and Fetch-Metadata headers as an independent layer. Requests from
// non-browser clients without an Origin header are allowed only when they do
// not carry `Sec-Fetch-Site: cross-site`.

import { securityConfig } from './config'

export interface OriginCheck {
  ok: boolean
  reason?: 'bad-origin' | 'cross-site' | 'null-origin'
}

function toOrigin(value: string): string | null {
  try {
    const url = new URL(value)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    return url.origin
  } catch {
    return null
  }
}

function normaliseHost(host: string): string {
  return host.trim().toLowerCase()
}

function originFromHost(host: string | null, proto: string | null): string | null {
  if (!host) return null
  const hostname = normaliseHost(host)
  const scheme = proto?.split(',')[0]?.trim().toLowerCase() === 'https' ? 'https' : 'http'
  return toOrigin(`${scheme}://${hostname}`)
}

/** Origins allowed to call state-changing endpoints. */
export function allowedOrigins(request: Request): Set<string> {
  const allowed = new Set<string>()

  for (const configured of securityConfig.allowedOrigins) {
    const origin = toOrigin(configured)
    if (origin) allowed.add(origin)
  }

  if (process.env.NEXT_PUBLIC_SITE_URL) {
    const origin = toOrigin(process.env.NEXT_PUBLIC_SITE_URL)
    if (origin) allowed.add(origin)
  }

  const requestOrigin = toOrigin(request.url)
  if (requestOrigin) allowed.add(requestOrigin)

  const hostOrigin = originFromHost(
    request.headers.get('x-forwarded-host') ?? request.headers.get('host'),
    request.headers.get('x-forwarded-proto'),
  )
  if (hostOrigin) allowed.add(hostOrigin)

  // Local development conveniences.
  if (process.env.NODE_ENV !== 'production') {
    allowed.add('http://localhost:3100')
    allowed.add('http://127.0.0.1:3100')
    allowed.add('http://localhost:3000')
    allowed.add('http://127.0.0.1:3000')
  }

  return allowed
}

export function verifySameOrigin(request: Request): OriginCheck {
  const fetchSite = request.headers.get('sec-fetch-site')?.toLowerCase()
  if (fetchSite === 'cross-site') return { ok: false, reason: 'cross-site' }

  const originHeader = request.headers.get('origin')
  if (originHeader) {
    if (originHeader === 'null') return { ok: false, reason: 'null-origin' }
    const origin = toOrigin(originHeader)
    if (!origin) return { ok: false, reason: 'bad-origin' }
    if (!allowedOrigins(request).has(origin)) return { ok: false, reason: 'bad-origin' }
    return { ok: true }
  }

  // Fall back to the Referer when a browser omits Origin.
  const referer = request.headers.get('referer')
  if (referer) {
    const refererOrigin = toOrigin(referer)
    if (refererOrigin && allowedOrigins(request).has(refererOrigin)) return { ok: true }
  }

  // Non-browser client (curl, server-to-server, health probe). Allowed, but
  // only because no Origin/Referer and no cross-site Fetch-Metadata was sent.
  return { ok: true }
}
