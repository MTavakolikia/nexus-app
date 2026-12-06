import { NextResponse, type NextRequest } from 'next/server'

const SESSION_COOKIE = 'nexus_session'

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

/**
 * Request proxy guard for the authenticated product area (Next.js 16 `proxy`
 * convention). This only checks for the presence of the session cookie so
 * redirects stay fast and dependency-free. Real validation happens server-side
 * in `(dashboard)/layout.tsx` and in each route via getSession()/requireSession().
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const hasSession = Boolean(req.cookies.get(SESSION_COOKIE)?.value)

  if (pathname === '/dashboard' || pathname.startsWith('/dashboard/')) {
    if (!hasSession) {
      const url = req.nextUrl.clone()
      url.pathname = '/login'
      url.search = ''
      url.searchParams.set('next', pathname + req.nextUrl.search)
      return NextResponse.redirect(url)
    }
    return NextResponse.next()
  }

  if (pathname.startsWith('/api') && !PUBLIC_API.has(pathname) && !hasSession) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  }

  // Auth pages are never redirected based on cookie presence here. A stale or
  // expired cookie would otherwise bounce /login -> /dashboard -> /login
  // forever. The login and signup pages validate the session server-side and
  // redirect only when it is real.
  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/signup', '/api/:path*'],
}
