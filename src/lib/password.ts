import { randomBytes, scryptSync, timingSafeEqual } from 'crypto'

// Node's built-in scrypt — no native dependency, safe defaults for passwords.
const KEYLEN = 64
const COST = 16384
const BLOCK = 8
const PARALLEL = 1

export const DEMO_PASSWORD = process.env.DEMO_PASSWORD?.trim() || 'nexus-demo'

export function hashPassword(password: string): string {
  const salt = randomBytes(16)
  const key = scryptSync(password.normalize('NFKC'), salt, KEYLEN, { N: COST, r: BLOCK, p: PARALLEL })
  return ['scrypt', COST, BLOCK, PARALLEL, salt.toString('base64url'), key.toString('base64url')].join('$')
}

export function verifyPassword(password: string, stored: string | null | undefined): boolean {
  if (!stored) return false
  const parts = stored.split('$')
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false
  const [, n, r, p, saltB64, keyB64] = parts
  try {
    const salt = Buffer.from(saltB64, 'base64url')
    const expected = Buffer.from(keyB64, 'base64url')
    const actual = scryptSync(password.normalize('NFKC'), salt, expected.length, {
      N: Number(n), r: Number(r), p: Number(p),
    })
    return actual.length === expected.length && timingSafeEqual(actual, expected)
  } catch {
    return false
  }
}

/** Minimum policy used by signup and reset flows. */
export function passwordIssues(password: string): string[] {
  const issues: string[] = []
  if (password.length < 8) issues.push('at least 8 characters')
  if (password.length > 128) issues.push('at most 128 characters')
  if (!/[a-zA-Z]/.test(password)) issues.push('one letter')
  if (!/[0-9]/.test(password)) issues.push('one number')
  return issues
}
