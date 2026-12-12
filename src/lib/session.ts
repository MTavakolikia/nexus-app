// Real, server-side authentication for NEXUS.
//
// - Password hashes: scrypt (see lib/password.ts), async in request paths
// - Sessions: random opaque tokens, only the SHA-256 hash is persisted
// - Cookie: HTTP-only, SameSite=Lax, Secure + __Host- prefix in production
// - Expiry: absolute TTL plus an idle timeout, both enforced server-side
// - Authorization: RBAC in lib/rbac.ts, enforced by the API layer
import { cookies } from 'next/headers'
import { createHash, randomBytes } from 'crypto'
import { db } from '@/lib/db'
import { can, permissionSet, type Permission } from '@/lib/rbac'
import type { Role, SessionUser } from '@/lib/types'

const isProduction = process.env.NODE_ENV === 'production'

/**
 * `__Host-` binds the cookie to the exact origin and requires Secure + Path=/.
 * Development runs over HTTP, so it keeps the plain name.
 */
export const SESSION_COOKIE = isProduction ? '__Host-nexus_session' : 'nexus_session'

const SESSION_TTL_MS = 30 * 24 * 3600_000 // absolute: 30 days
const SESSION_IDLE_MS = 7 * 24 * 3600_000 // idle: 7 days without activity
const LAST_USED_WRITE_INTERVAL_MS = 5 * 60_000
const MAX_SESSIONS_PER_USER = 20

type DbUser = {
  id: string; email: string; name: string; title: string; role: string
  avatarColor: string; emailVerifiedAt: Date | null
}

function toSession(user: DbUser): SessionUser {
  const role = user.role as Role
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    title: user.title,
    role,
    avatarColor: user.avatarColor,
    emailVerified: Boolean(user.emailVerifiedAt),
    permissions: permissionSet(role),
  }
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export function newOpaqueToken(): string {
  return randomBytes(32).toString('base64url')
}

function cookieOptions(remember: boolean) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: isProduction,
    path: '/',
    priority: 'high' as const,
    ...(remember ? { maxAge: Math.floor(SESSION_TTL_MS / 1000) } : {}),
  }
}

/** Creates a database-backed session and sets the HTTP-only cookie. */
export async function createSession(
  userId: string,
  opts: { remember?: boolean; userAgent?: string | null; ip?: string | null } = {},
): Promise<{ token: string; expiresAt: Date }> {
  const jar = await cookies()

  // Session rotation: revoke the session currently attached to this browser
  // before issuing a new token. Prevents a planted/stale token from surviving a
  // privilege change (login, password change) while other devices stay signed in.
  const previousToken = jar.get(SESSION_COOKIE)?.value
  if (previousToken) {
    await db.authSession
      .deleteMany({ where: { tokenHash: hashToken(previousToken) } })
      .catch(() => {})
  }

  const token = newOpaqueToken()
  const now = new Date()
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS)
  await db.authSession.create({
    data: {
      userId,
      tokenHash: hashToken(token),
      expiresAt,
      lastUsedAt: now,
      userAgent: opts.userAgent?.slice(0, 300) ?? null,
      ip: opts.ip ?? null,
    },
  })
  await db.user.update({ where: { id: userId }, data: { lastLoginAt: now } })

  // Cap concurrent devices; the oldest sessions are revoked first.
  const existing = await db.authSession.findMany({
    where: { userId },
    orderBy: { lastUsedAt: 'desc' },
    select: { id: true },
    skip: MAX_SESSIONS_PER_USER,
  })
  if (existing.length) {
    await db.authSession.deleteMany({ where: { id: { in: existing.map((row) => row.id) } } }).catch(() => {})
  }

  jar.set(SESSION_COOKIE, token, cookieOptions(opts.remember ?? false))

  // Opportunistic cleanup of expired sessions/tokens.
  void db.authSession.deleteMany({ where: { expiresAt: { lt: now } } }).catch(() => {})
  void db.authToken.deleteMany({ where: { expiresAt: { lt: now } } }).catch(() => {})

  return { token, expiresAt }
}

/** Full server-side validation of the current session. */
export async function getSession(): Promise<SessionUser | null> {
  const jar = await cookies()
  const token = jar.get(SESSION_COOKIE)?.value
  if (!token) return null

  const row = await db.authSession.findUnique({
    where: { tokenHash: hashToken(token) },
    include: {
      user: { select: { id: true, email: true, name: true, title: true, role: true, avatarColor: true, emailVerifiedAt: true } },
    },
  })
  if (!row) return null

  const now = Date.now()
  if (row.expiresAt.getTime() <= now) {
    await db.authSession.delete({ where: { id: row.id } }).catch(() => {})
    return null
  }

  // Idle timeout: a stolen token stops working once the real user goes quiet.
  if (row.lastUsedAt.getTime() + SESSION_IDLE_MS <= now) {
    await db.authSession.delete({ where: { id: row.id } }).catch(() => {})
    return null
  }

  // Touch activity at most every few minutes to avoid a write per request.
  if (now - row.lastUsedAt.getTime() > LAST_USED_WRITE_INTERVAL_MS) {
    void db.authSession
      .update({ where: { id: row.id }, data: { lastUsedAt: new Date(now) } })
      .catch(() => {})
  }

  return toSession(row.user)
}

export async function requireSession(): Promise<SessionUser> {
  const session = await getSession()
  if (!session) throw new UnauthorizedError('Authentication required')
  return session
}

/** Revokes the current session row and clears the cookie. */
export async function destroySession(): Promise<void> {
  const jar = await cookies()
  const token = jar.get(SESSION_COOKIE)?.value
  if (token) {
    await db.authSession.deleteMany({ where: { tokenHash: hashToken(token) } }).catch(() => {})
  }
  jar.set(SESSION_COOKIE, '', { ...cookieOptions(false), maxAge: 0 })
}

export async function destroyAllSessions(userId: string): Promise<void> {
  await db.authSession.deleteMany({ where: { userId } }).catch(() => {})
}

export async function revokeSession(userId: string, sessionId: string): Promise<boolean> {
  const result = await db.authSession.deleteMany({ where: { id: sessionId, userId } })
  return result.count > 0
}

export async function listSessions(userId: string) {
  return db.authSession.findMany({
    where: { userId, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: 'desc' },
    select: { id: true, createdAt: true, lastUsedAt: true, expiresAt: true, userAgent: true, ip: true },
  })
}

// ── One-time tokens (email verification, password reset) ────────────────────

export type AuthTokenType = 'EMAIL_VERIFY' | 'PASSWORD_RESET'

export async function issueAuthToken(userId: string, type: AuthTokenType, ttlMs: number): Promise<string> {
  const token = newOpaqueToken()
  await db.authToken.create({
    data: { userId, type, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + ttlMs) },
  })
  return token
}

/** Validates and consumes a one-time token. Returns the user id or null. */
export async function consumeAuthToken(token: string, type: AuthTokenType): Promise<string | null> {
  if (!token) return null
  const row = await db.authToken.findUnique({ where: { tokenHash: hashToken(token) } })
  if (!row || row.type !== type || row.usedAt || row.expiresAt.getTime() <= Date.now()) return null
  const now = new Date()
  const result = await db.authToken.updateMany({ where: { id: row.id, usedAt: null }, data: { usedAt: now } })
  return result.count === 1 ? row.userId : null
}

export async function findUserByEmail(email: string) {
  return db.user.findUnique({ where: { email: email.trim().toLowerCase() } })
}

export function assertCan(session: SessionUser, permission: Permission): void {
  if (!can(session.role, permission)) {
    throw new ForbiddenError(`Requires permission: ${permission}`)
  }
}

export class UnauthorizedError extends Error {}
export class ForbiddenError extends Error {}

export function sessionToUserDTO(u: DbUser): SessionUser {
  return toSession(u)
}
