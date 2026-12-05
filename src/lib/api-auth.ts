import { NextResponse } from 'next/server'
import { assertCan, ForbiddenError, requireSession, UnauthorizedError } from '@/lib/session'
import type { Permission } from '@/lib/rbac'
import type { SessionUser } from '@/lib/types'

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
      return { ok: false, response: NextResponse.json({ error: 'Authentication required' }, { status: 401 }) }
    }
    if (error instanceof ForbiddenError) {
      return { ok: false, response: NextResponse.json({ error: error.message }, { status: 403 }) }
    }
    throw error
  }
}

export function clientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0]!.trim()
  return req.headers.get('x-real-ip') ?? 'unknown'
}

/** Rejects cross-site form posts (defence in depth on top of SameSite cookies). */
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin')
  if (!origin) return true // non-browser clients / server-to-server
  try {
    const originHost = new URL(origin).host
    const requestHost = req.headers.get('x-forwarded-host') ?? req.headers.get('host')
    if (requestHost && originHost === requestHost) return true
    return originHost === new URL(req.url).host
  } catch {
    return false
  }
}

export function badRequest(message: string): NextResponse {
  return NextResponse.json({ error: message }, { status: 400 })
}

export function unauthorized(): NextResponse {
  return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
}
