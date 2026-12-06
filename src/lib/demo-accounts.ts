import { db } from '@/lib/db'
import { DEMO_PASSWORD } from '@/lib/password'

/**
 * Seeded accounts that cover the full authorization matrix. The list can be
 * narrowed or reordered from .env without touching code:
 *
 *   DEMO_LOGIN_ACCOUNTS="mohammad@acme.dev,sarah@acme.dev,viewer@acme.dev"
 *
 * `viewer@acme.dev` (USER) and `root@acme.dev` (SUPER_ADMIN) are created by
 * `npm run db:seed-roles`; the rest come from `npm run db:seed`.
 */
const DEFAULT_DEMO_EMAILS = [
  'mohammad@acme.dev', // TEAM_LEAD
  'sarah@acme.dev', // PLATFORM_ADMIN
  'alex@acme.dev', // ADMIN
  'emma@acme.dev', // SECURITY_ADMIN
  'priya@acme.dev', // DEVELOPER
  'jonas@acme.dev', // ENGINEER
  'viewer@acme.dev', // USER (read-only)
  'root@acme.dev', // SUPER_ADMIN
]

export type DemoAccount = {
  email: string
  name: string
  role: string
  password: string
}

/** Demo access is on by default in development and off in production. */
export function demoLoginEnabled(): boolean {
  const flag = process.env.DEMO_LOGIN_ENABLED?.trim().toLowerCase()
  if (flag === 'true' || flag === '1' || flag === 'yes') return true
  if (flag === 'false' || flag === '0' || flag === 'no') return false
  return process.env.NODE_ENV !== 'production'
}

function configuredEmails(): string[] {
  const raw = process.env.DEMO_LOGIN_ACCOUNTS?.trim()
  if (!raw) return DEFAULT_DEMO_EMAILS
  return raw
    .split(',')
    .map((entry) => entry.trim().split(':')[0].trim())
    .filter(Boolean)
}

/** Accounts that exist in the database and can be offered on the login screen. */
export async function getDemoAccounts(): Promise<DemoAccount[]> {
  if (!demoLoginEnabled()) return []

  const emails = configuredEmails()
  if (emails.length === 0) return []

  const users = await db.user.findMany({
    where: { email: { in: emails } },
    select: { email: true, name: true, role: true, passwordHash: true },
  })
  const byEmail = new Map(users.map((user) => [user.email.toLowerCase(), user]))

  return emails.flatMap((email) => {
    const user = byEmail.get(email.toLowerCase())
    if (!user || !user.passwordHash) return []
    return [{ email: user.email, name: user.name, role: user.role, password: DEMO_PASSWORD }]
  })
}
