import { NextResponse, type NextRequest } from 'next/server'
import {
  applySecurityHeaders,
  buildContentSecurityPolicy,
  generateNonce,
} from '@/lib/security/headers'
import { verifySameOrigin } from '@/lib/security/origin'

/** API routes that must be reachable without a session. */
const PUBLIC_API = new Set([
  '/api',
  '/api/auth/login',
  '/api/auth/signup',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/api/auth/verify-email',
  '/api/contact',
])

function sessionCookieName(): string {
  // `__Host-` forces Secure + Path=/ + no Domain. Production only, because the
  // development server runs over plain HTTP.
  return process.env.NODE_ENV === 'production' ? '__Host-nexus_session' : 'nexus_session'
}

function requestId(req: NextRequest): string {
  const supplied = req.headers.get('x-request-id')?.trim()
  if (supplied && /^[A-Za-z0-9._:-]{8,128}$/.test(supplied)) return supplied
  return crypto.randomUUID()
}

/**
 * Edge guard for the authenticated product area and the API surface.
 *
 * This is intentionally a fast, dependency-light layer: cookie presence,
 * origin checks and security headers. Authoritative session validation still
 * happens in `(dashboard)/layout.tsx` and in every route handler.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const dev = process.env.NODE_ENV !== 'production'
  const id = requestId(req)
  const nonce = generateNonce()

  const isApi = pathname === '/api' || pathname.startsWith('/api/')
  const isDashboard = pathname === '/dashboard' || pathname.startsWith('/dashboard/')

  // Cross-site browser requests must not reach state-changing API handlers.
  // SameSite cookies are the first line; this is the independent second line.
  if (isApi) {
    const originCheck = verifySameOrigin(req)
    if (!originCheck.ok) {
      const denied = NextResponse.json(
        { error: 'Invalid request origin.' },
        { status: 403, headers: { 'X-Request-Id': id, 'Cache-Control': 'no-store' } },
      )
      applySecurityHeaders(denied.headers, { dev, contentSecurityPolicy: "default-src 'none'" })
      return denied
    }
  }

  const hasSession = Boolean(req.cookies.get(sessionCookieName())?.value)

  if (isDashboard && !hasSession) {
    const url = req.nextUrl.clone()
    url.pathname = '/login'
    url.search = ''
    url.searchParams.set('next', pathname + req.nextUrl.search)
    const redirect = NextResponse.redirect(url)
    redirect.headers.set('X-Request-Id', id)
    applySecurityHeaders(redirect.headers, { dev })
    return redirect
  }

  if (isApi && !PUBLIC_API.has(pathname) && !hasSession) {
    const denied = NextResponse.json(
      { error: 'Authentication required' },
      { status: 401, headers: { 'X-Request-Id': id, 'Cache-Control': 'no-store' } },
    )
    applySecurityHeaders(denied.headers, { dev, contentSecurityPolicy: "default-src 'none'" })
    return denied
  }

  const csp = isApi
    ? "default-src 'none'; frame-ancestors 'none'"
    : buildContentSecurityPolicy({ nonce, dev })

  const requestHeaders = new Headers(req.headers)
  requestHeaders.set('x-request-id', id)
  if (!isApi) {
    requestHeaders.set('x-nonce', nonce)
    requestHeaders.set('Content-Security-Policy', csp)
  }

  const response = NextResponse.next({ request: { headers: requestHeaders } })
  response.headers.set('X-Request-Id', id)
  applySecurityHeaders(response.headers, { dev, contentSecurityPolicy: csp })

  return response
}

export const config = {
  // Run on pages and API routes, never on static assets. The app is fully
  // dynamic because nonces are generated per request.
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|txt|xml|webmanifest|woff|woff2)$).*)',
  ],
}
