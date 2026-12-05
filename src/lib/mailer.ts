// Transactional email adapter.
//
// No SMTP provider is configured for the demo, so messages are written to the
// server log. In development the one-time link is also returned to the caller so
// the full verify/reset flow can be exercised without an inbox. Wire a provider
// (Resend/SES/Postmark) inside `deliver()` for production.
export interface AuthEmail {
  to: string
  subject: string
  url: string
  kind: 'verify-email' | 'password-reset'
}

export function authLinksExposed(): boolean {
  return process.env.NODE_ENV !== 'production' || process.env.AUTH_EXPOSE_LINKS === 'true'
}

export async function sendAuthEmail(message: AuthEmail): Promise<{ delivered: boolean; previewUrl?: string }> {
  console.info(`[nexus:mail] ${message.kind} -> ${message.to} :: ${message.url}`)
  return authLinksExposed()
    ? { delivered: false, previewUrl: message.url }
    : { delivered: true }
}
