import { NextResponse } from 'next/server'
import { assertCan, ForbiddenError, requireSession, UnauthorizedError } from '@/lib/session'
import type { Permission } from '@/lib/rbac'
import type { SessionUser } from '@/lib/types'
import { securityConfig } from '@/lib/security/config'
import { resolveClientIp, type ClientIpResult } from '@/lib/security/ip'
import { verifySameOrigin } from '@/lib/security/origin'
import { getRequestId } from '@/lib/security/http'

export type AuthGate =
  | { ok: true; session: SessionUser }
  | { ok: false; response: NextResponse }

/**
 * API auth + authorization gate.
 *
 * const auth = await authGate('deployments.create')
 * if (!auth.ok) return auth.response
 */
export async function authGate(permission?: Permission): Promise<AuthGate> {
  try {
    const session = await requireSession()
    if (permission) assertCan(session, permission)
    return { ok: true, session }
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: 'Authentication required' },
          { status: 401, headers: { 'Cache-Control': 'no-store' } },
        ),
      }
    }
    if (error instanceof ForbiddenError) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: error.message },
          { status: 403, headers: { 'Cache-Control': 'no-store' } },
        ),
      }
    }
    throw error
  }
}

/** Resolves the client address using trusted-proxy-aware logic. */
export function clientIpDetails(req: Request): ClientIpResult {
  return resolveClientIp(req.headers, {
    trustProxy: securityConfig.trustProxy,
    trustedProxyCidrs: securityConfig.trustedProxyCidrs,
  })
}

export function clientIp(req: Request): string {
  return clientIpDetails(req).ip
}

/** Request id + IP in one call, for security logs and rate-limit keys. */
export function requestContext(req: Request): { requestId: string; ip: string } {
  return { requestId: getRequestId(req), ip: clientIp(req) }
}

/**
 * Rejects cross-site form posts and unsafe origins.
 * Defence in depth on top of SameSite cookies and Fetch Metadata.
 */
export function isSameOrigin(req: Request): boolean {
  return verifySameOrigin(req).ok
}

export function badRequest(message: string): NextResponse {
  return NextResponse.json({ error: message }, { status: 400, headers: { 'Cache-Control': 'no-store' } })
}

export function unauthorized(): NextResponse {
  return NextResponse.json(
    { error: 'Authentication required' },
    { status: 401, headers: { 'Cache-Control': 'no-store' } },
  )
}
