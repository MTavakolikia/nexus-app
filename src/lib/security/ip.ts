// Trusted client-IP extraction.
//
// `X-Forwarded-For` is an append-only chain supplied by proxies. We walk it from
// right to left and skip hops that belong to known proxies. The first hop that
// is not trusted is the client. If an attacker injects values on the left, they
// are never reached while the right-hand proxy hop is trusted.
//
// The implementation is dependency-free and safe to use on the edge runtime.

export interface ParsedIp {
  version: 4 | 6
  /** Numeric value of the address, big-endian, in a BigInt. */
  value: bigint
  bits: 32 | 128
}

export interface ParsedCidr {
  ip: ParsedIp
  prefix: number
}

function parseIpv4(input: string): ParsedIp | null {
  const parts = input.split('.')
  if (parts.length !== 4) return null
  let value = 0n
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null
    const octet = Number(part)
    if (octet < 0 || octet > 255) return null
    value = (value << 8n) | BigInt(octet)
  }
  return { version: 4, value, bits: 32 }
}

function parseIpv6(input: string): ParsedIp | null {
  let address = input
  // Support an embedded IPv4 suffix (e.g. ::ffff:127.0.0.1).
  if (address.includes('.')) {
    const lastColon = address.lastIndexOf(':')
    if (lastColon === -1) return null
    const v4 = parseIpv4(address.slice(lastColon + 1))
    if (!v4) return null
    const hi = (v4.value >> 16n) & 0xffffn
    const lo = v4.value & 0xffffn
    address = `${address.slice(0, lastColon)}:${hi.toString(16)}:${lo.toString(16)}`
  }

  const halves = address.split('::')
  if (halves.length > 2) return null
  const left = halves[0] ? halves[0].split(':') : []
  const right = halves.length === 2 && halves[1] ? halves[1].split(':') : []

  const groups: string[] = [...left, ...right]
  if (halves.length === 1 && groups.length !== 8) return null
  if (halves.length === 2 && groups.length > 7) return null
  if (groups.length === 0) return null

  for (const group of groups) {
    if (!/^[0-9a-fA-F]{1,4}$/.test(group)) return null
  }

  const missing = 8 - groups.length
  const expanded =
    halves.length === 2
      ? [...left, ...Array.from({ length: missing }, () => '0'), ...right]
      : groups

  if (expanded.length !== 8) return null

  let value = 0n
  for (const group of expanded) {
    value = (value << 16n) | BigInt(parseInt(group, 16))
  }
  return { version: 6, value, bits: 128 }
}

/** Parses an IPv4/IPv6 address, stripping brackets, ports and zone ids. */
export function parseIp(raw: string): ParsedIp | null {
  if (!raw) return null
  let input = raw.trim().toLowerCase()
  if (!input || input === 'unknown' || input === 'null') return null

  // [2001:db8::1]:443 -> 2001:db8::1
  if (input.startsWith('[') && input.includes(']')) {
    input = input.slice(1, input.indexOf(']'))
  }

  // 2001:db8::1%eth0 -> 2001:db8::1
  const zone = input.indexOf('%')
  if (zone !== -1) input = input.slice(0, zone)

  if (/^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(input)) {
    return parseIpv4(input.slice(0, input.lastIndexOf(':')))
  }
  if (input.includes(':')) return parseIpv6(input)
  return parseIpv4(input)
}

export function parseCidr(raw: string): ParsedCidr | null {
  const [address, prefixRaw] = raw.trim().split('/')
  const ip = parseIp(address ?? '')
  if (!ip) return null
  const prefix = prefixRaw === undefined ? ip.bits : Number(prefixRaw)
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > ip.bits) return null
  return { ip, prefix }
}

export function ipInCidr(ip: ParsedIp, cidr: ParsedCidr): boolean {
  if (ip.version !== cidr.ip.version) return false
  if (cidr.prefix === 0) return true
  const shift = BigInt(ip.bits - cidr.prefix)
  return ip.value >> shift === cidr.ip.value >> shift
}

const proxyCache = new Map<string, ParsedCidr | null>()

function trustedProxies(cidrs: readonly string[]): ParsedCidr[] {
  const result: ParsedCidr[] = []
  for (const raw of cidrs) {
    let parsed = proxyCache.get(raw)
    if (parsed === undefined) {
      parsed = parseCidr(raw)
      proxyCache.set(raw, parsed)
    }
    if (parsed) result.push(parsed)
  }
  return result
}

export function isTrustedProxy(raw: string, trusted: readonly ParsedCidr[]): boolean {
  const ip = parseIp(raw)
  if (!ip) return false
  return trusted.some((cidr) => ipInCidr(ip, cidr))
}

export interface ClientIpResult {
  ip: string
  /** Where the address came from, useful for security logs. */
  source: 'x-forwarded-for' | 'x-real-ip' | 'forwarded' | 'unknown'
  trustedProxy: boolean
}

function cleanHeaderValue(value: string): string {
  return value.replace(/[\r\n\t]/g, '').trim()
}

/**
 * Resolves the client address from proxy headers.
 *
 * Callers must pass the request headers and whether proxy headers are trusted
 * (see `securityConfig.trustProxy` and `securityConfig.trustedProxyCidrs`).
 */
export function resolveClientIp(
  headers: Headers,
  options: { trustProxy: boolean; trustedProxyCidrs: readonly string[] },
): ClientIpResult {
  if (!options.trustProxy) {
    return { ip: 'unknown', source: 'unknown', trustedProxy: false }
  }

  const trusted = trustedProxies(options.trustedProxyCidrs)

  const forwardedFor = headers.get('x-forwarded-for')
  if (forwardedFor) {
    const hops = forwardedFor
      .split(',')
      .map(cleanHeaderValue)
      .filter(Boolean)
    if (hops.length) {
      // Right-to-left: the last hop was appended by the nearest proxy.
      for (let i = hops.length - 1; i >= 0; i -= 1) {
        const hop = hops[i]!
        if (!parseIp(hop)) continue
        if (isTrustedProxy(hop, trusted)) continue
        return { ip: hop, source: 'x-forwarded-for', trustedProxy: true }
      }
      // Every hop is a trusted proxy — return the left-most valid address.
      const leftMost = hops.find((hop) => parseIp(hop))
      if (leftMost) {
        return { ip: leftMost, source: 'x-forwarded-for', trustedProxy: true }
      }
    }
  }

  const realIp = headers.get('x-real-ip')
  if (realIp) {
    const cleaned = cleanHeaderValue(realIp)
    if (parseIp(cleaned)) {
      return { ip: cleaned, source: 'x-real-ip', trustedProxy: true }
    }
  }

  // RFC 7239 `Forwarded` is rarely used, but parse the first `for=` value.
  const forwarded = headers.get('forwarded')
  if (forwarded) {
    const match = /for="?([^;",]+)"?/i.exec(forwarded)
    if (match?.[1]) {
      const cleaned = cleanHeaderValue(match[1])
      if (parseIp(cleaned)) {
        return { ip: cleaned, source: 'forwarded', trustedProxy: true }
      }
    }
  }

  return { ip: 'unknown', source: 'unknown', trustedProxy: false }
}

/** Stable, non-reversible identifier for logs and rate-limit keys. */
export async function hashIdentifier(value: string): Promise<string> {
  const data = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}
