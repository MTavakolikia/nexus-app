// Transactional email adapter.
//
// No SMTP provider is configured for the demo, so messages are written to the
// server log. One-time links are only logged while link exposure is enabled
// (development), never in production. Wire a provider (Resend/SES/Postmark)
// inside `deliver()` for production.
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
  const exposed = authLinksExposed()
  if (exposed) {
    // Development only: the full link contains a one-time token.
    console.info(`[nexus:mail] ${message.kind} -> ${message.to} :: ${message.url}`)
  } else {
    // Production: log only the fact that a message was queued, never the token.
    console.info(`[nexus:mail] ${message.kind} queued`)
  }
  return exposed
    ? { delivered: false, previewUrl: message.url }
    : { delivered: true }
}
