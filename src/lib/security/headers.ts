// Security response headers and Content Security Policy.
//
// This module is intentionally dependency-free and edge-safe because it runs
// inside `src/proxy.ts`, before any Node-only code is available.

export interface CspOptions {
  nonce: string
  dev: boolean
}

export function generateNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(18))
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

/**
 * Nonce-based CSP. `strict-dynamic` lets Next.js load its own chunks from the
 * nonce-bearing bootstrap script while blocking injected inline scripts.
 */
export function buildContentSecurityPolicy({ nonce, dev }: CspOptions): string {
  const scriptSrc = [
    "'self'",
    `'nonce-${nonce}'`,
    "'strict-dynamic'",
    ...(dev ? ["'unsafe-eval'"] : []),
  ].join(' ')

  const connectSrc = dev ? "'self' ws: wss:" : "'self'"

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    // Tailwind and component libraries use inline style attributes, which CSP
    // cannot cover with a nonce; styles carry no script execution capability.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self' data:",
    "media-src 'self'",
    "manifest-src 'self'",
    "worker-src 'self' blob:",
    `connect-src ${connectSrc}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(dev ? [] : ['upgrade-insecure-requests']),
  ].join('; ')
}

export interface SecurityHeaderOptions {
  dev: boolean
  /** Omit to leave CSP to the caller (used for API JSON responses). */
  contentSecurityPolicy?: string
  hsts?: boolean
}

/** Baseline headers applied to every response, including errors and redirects. */
export function securityHeaders({
  dev,
  contentSecurityPolicy,
  hsts = !dev,
}: SecurityHeaderOptions): Record<string, string> {
  const headers: Record<string, string> = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy':
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'X-DNS-Prefetch-Control': 'off',
    'X-Permitted-Cross-Domain-Policies': 'none',
  }
  if (contentSecurityPolicy) headers['Content-Security-Policy'] = contentSecurityPolicy
  if (hsts) headers['Strict-Transport-Security'] = 'max-age=63072000; includeSubDomains; preload'
  return headers
}

export function applySecurityHeaders(headers: Headers, options: SecurityHeaderOptions): void {
  for (const [name, value] of Object.entries(securityHeaders(options))) {
    headers.set(name, value)
  }
}
