'use client'
// Non-blocking prompt to verify the account email. Dismissible and only shown
// once the bootstrap payload confirms an unverified session.
import { useState } from 'react'
import { MailCheck, X } from 'lucide-react'
import { toast } from 'sonner'
import { useBootstrap } from '@/features/use-platform'
import { Button } from '@/components/ui/button'

export function EmailVerificationBanner() {
  const { data } = useBootstrap()
  const [dismissed, setDismissed] = useState(false)
  const [sending, setSending] = useState(false)

  if (dismissed || !data?.session || data.session.emailVerified) return null

  async function resend() {
    setSending(true)
    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error ?? 'Could not send the verification email.')
      if (json.previewUrl) {
        toast.success('Verification link ready', {
          description: 'Development mode: open the preview link from the server log.',
        })
        console.info('[nexus:verify]', json.previewUrl)
      } else {
        toast.success('Verification email sent')
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Something went wrong')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="fixed inset-x-3 bottom-3 z-[55] mx-auto flex max-w-xl items-start gap-3 rounded-lg border border-[color-mix(in_oklch,var(--warning)_45%,transparent)] bg-[color-mix(in_oklch,var(--warning)_12%,var(--card))] px-3.5 py-3 text-xs shadow-lg backdrop-blur">
      <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warning)]" />
      <div className="min-w-0 flex-1">
        <div className="font-semibold">Verify your email address</div>
        <p className="mt-0.5 text-muted-foreground">
          Confirm {data.session.email} to unlock account recovery and security notifications.
        </p>
      </div>
      <Button size="sm" variant="outline" className="h-7 shrink-0 text-[11px]" onClick={resend} disabled={sending}>
        {sending ? 'Sending…' : 'Resend'}
      </Button>
      <button
        onClick={() => setDismissed(true)}
        aria-label="Dismiss"
        className="mt-0.5 text-muted-foreground transition-colors hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
