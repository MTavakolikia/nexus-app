import { randomBytes, scrypt, scryptSync, timingSafeEqual, type ScryptOptions } from 'crypto'
import { promisify } from 'util'

// Node's built-in scrypt — no native dependency.
//
// Request handlers must use the async variants: synchronous scrypt blocks the
// event loop for every login/reset and is a trivial CPU-exhaustion vector.
const KEYLEN = 64
/** 2^15. Memory cost is 128*N*r ≈ 32 MiB. */
const COST = 32768
const BLOCK = 8
const PARALLEL = 1
const MAXMEM = 128 * COST * BLOCK * 2

const scryptAsync = promisify(scrypt) as (
  password: string | Buffer,
  salt: string | Buffer,
  keylen: number,
  options: ScryptOptions,
) => Promise<Buffer>

export const DEMO_PASSWORD = process.env.DEMO_PASSWORD?.trim() || 'nexus-demo'

function formatHash(salt: Buffer, key: Buffer, cost: number, block: number, parallel: number): string {
  return ['scrypt', cost, block, parallel, salt.toString('base64url'), key.toString('base64url')].join('$')
}

interface ParsedHash {
  cost: number
  block: number
  parallel: number
  salt: Buffer
  key: Buffer
}

function parseHash(stored: string | null | undefined): ParsedHash | null {
  if (!stored) return null
  const parts = stored.split('$')
  if (parts.length !== 6 || parts[0] !== 'scrypt') return null
  const [, n, r, p, saltB64, keyB64] = parts
  const cost = Number(n)
  const block = Number(r)
  const parallel = Number(p)
  if (!Number.isInteger(cost) || !Number.isInteger(block) || !Number.isInteger(parallel)) return null
  if (cost < 2 || block < 1 || parallel < 1) return null
  try {
    return {
      cost,
      block,
      parallel,
      salt: Buffer.from(saltB64!, 'base64url'),
      key: Buffer.from(keyB64!, 'base64url'),
    }
  } catch {
    return null
  }
}

/** Synchronous variant for seed/maintenance scripts only. */
export function hashPassword(password: string): string {
  const salt = randomBytes(16)
  const key = scryptSync(password.normalize('NFKC'), salt, KEYLEN, {
    N: COST,
    r: BLOCK,
    p: PARALLEL,
    maxmem: MAXMEM,
  })
  return formatHash(salt, key, COST, BLOCK, PARALLEL)
}

/** Async password hashing for request handlers. */
export async function hashPasswordAsync(password: string): Promise<string> {
  const salt = randomBytes(16)
  const key = await scryptAsync(password.normalize('NFKC'), salt, KEYLEN, {
    N: COST,
    r: BLOCK,
    p: PARALLEL,
    maxmem: MAXMEM,
  })
  return formatHash(salt, key, COST, BLOCK, PARALLEL)
}

/** Synchronous variant for scripts only. */
export function verifyPassword(password: string, stored: string | null | undefined): boolean {
  return verifySync(password, stored)
}

/** Async password verification for request handlers. */
export async function verifyPasswordAsync(
  password: string,
  stored: string | null | undefined,
): Promise<boolean> {
  const parsed = parseHash(stored)
  if (!parsed) return false
  try {
    const actual = await scryptAsync(password.normalize('NFKC'), parsed.salt, parsed.key.length, {
      N: parsed.cost,
      r: parsed.block,
      p: parsed.parallel,
      maxmem: Math.max(MAXMEM, 128 * parsed.cost * parsed.block * 2),
    })
    return actual.length === parsed.key.length && timingSafeEqual(actual, parsed.key)
  } catch {
    return false
  }
}

function verifySync(password: string, stored: string | null | undefined): boolean {
  const parsed = parseHash(stored)
  if (!parsed) return false
  try {
    const actual = scryptSync(password.normalize('NFKC'), parsed.salt, parsed.key.length, {
      N: parsed.cost,
      r: parsed.block,
      p: parsed.parallel,
      maxmem: Math.max(MAXMEM, 128 * parsed.cost * parsed.block * 2),
    })
    return actual.length === parsed.key.length && timingSafeEqual(actual, parsed.key)
  } catch {
    return false
  }
}

/** True when an existing hash should be upgraded to the current cost. */
export function passwordNeedsRehash(stored: string | null | undefined): boolean {
  const parsed = parseHash(stored)
  if (!parsed) return true
  return parsed.cost < COST || parsed.block < BLOCK || parsed.parallel < PARALLEL
}

const COMMON_PASSWORDS = new Set([
  'password',
  'password1',
  'password123',
  'password1234',
  '123456789012',
  '1234567890123',
  'qwertyuiop12',
  'qwertyuiop123',
  'letmein12345',
  'welcome12345',
  'admin1234567',
  'nexus-demo',
  'nexus-demo1',
])

/**
 * Password policy used by signup, reset and change-password.
 * Length is the dominant factor; composition rules are kept intentionally light.
 */
export function passwordIssues(password: string): string[] {
  const issues: string[] = []
  if (password.length < 12) issues.push('at least 12 characters')
  if (password.length > 128) issues.push('at most 128 characters')
  if (!/[a-zA-Z]/.test(password)) issues.push('one letter')
  if (!/[0-9]/.test(password)) issues.push('one number')
  if (/\s/.test(password)) issues.push('no whitespace')
  if (COMMON_PASSWORDS.has(password.toLowerCase())) issues.push('not a common password')
  return issues
}
