'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, CheckCircle2, Loader2, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ShimmerButton } from '@/components/ui/magicui/shimmer-button'
import { AuthAlert, AuthCard, AuthField } from './auth-ui'

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    setPending(true)
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(typeof json.error === 'string' ? json.error : 'Unable to send the reset email.')
        return
      }
      setSent(true)
      if (typeof json.previewUrl === 'string' && json.previewUrl.startsWith('http')) {
        setPreviewUrl(json.previewUrl)
      }
    } catch {
      setError('Network error. Check your connection and try again.')
    } finally {
      setPending(false)
    }
  }

  if (sent) {
    return (
      <AuthCard
        title="Check your inbox"
        description="If an account exists for that email, a reset link is on its way."
        footer={
          <Link href="/login" className="inline-flex items-center gap-1.5 font-medium text-[var(--primary)] hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
          </Link>
        }
      >
        <div className="flex flex-col items-center rounded-lg border border-border/70 bg-muted/30 px-5 py-8 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[color-mix(in_oklch,var(--success)_15%,transparent)] text-[var(--success)]">
            <CheckCircle2 className="h-5 w-5" />
          </span>
          <p className="mt-3 text-sm font-medium">Reset email requested</p>
          <p className="mt-1 max-w-xs text-[12px] leading-relaxed text-muted-foreground">
            The link expires in one hour. Didn&apos;t get it? Check spam or request another.
          </p>
          {previewUrl && (
            <Button asChild size="sm" variant="outline" className="mt-4 gap-1.5">
              <a href={previewUrl}>
                <Mail className="h-3.5 w-3.5" /> Open dev reset link
              </a>
            </Button>
          )}
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="Reset your password"
      description="Enter the email on your account and we'll send a secure reset link."
      footer={
        <Link href="/login" className="inline-flex items-center gap-1.5 font-medium text-[var(--primary)] hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
        </Link>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {error && <AuthAlert>{error}</AuthAlert>}
        <AuthField
          label="Work email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <ShimmerButton type="submit" className="w-full gap-1.5" disabled={pending}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {pending ? 'Sending…' : 'Send reset link'}
        </ShimmerButton>
      </form>
    </AuthCard>
  )
}
