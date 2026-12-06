'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ShimmerButton } from '@/components/ui/magicui/shimmer-button'
import { AuthAlert, AuthCard, PasswordField, PasswordStrength } from './auth-ui'

export function ResetPasswordForm() {
  const search = useSearchParams()
  const token = search.get('token') ?? ''

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [done, setDone] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    if (password !== confirm) {
      setError('The passwords do not match.')
      return
    }
    setPending(true)
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ token, password }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(typeof json.error === 'string' ? json.error : 'Unable to reset your password.')
        return
      }
      setDone(true)
    } catch {
      setError('Network error. Check your connection and try again.')
    } finally {
      setPending(false)
    }
  }

  if (!token) {
    return (
      <AuthCard
        title="This link is incomplete"
        description="The reset link is missing its token. Request a new one to continue."
        footer={
          <Link href="/login" className="inline-flex items-center gap-1.5 font-medium text-[var(--primary)] hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
          </Link>
        }
      >
        <Button asChild className="w-full">
          <Link href="/forgot-password">Request a new reset link</Link>
        </Button>
      </AuthCard>
    )
  }

  if (done) {
    return (
      <AuthCard
        title="Password updated"
        description="Your password has been changed and all other sessions were signed out."
      >
        <div className="flex flex-col items-center rounded-lg border border-border/70 bg-muted/30 px-5 py-8 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[color-mix(in_oklch,var(--success)_15%,transparent)] text-[var(--success)]">
            <CheckCircle2 className="h-5 w-5" />
          </span>
          <p className="mt-3 text-sm font-medium">You&apos;re all set</p>
          <Button asChild className="mt-4 gap-1.5">
            <Link href="/login">Sign in with your new password</Link>
          </Button>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="Choose a new password"
      description="Pick a strong password you haven't used on NEXUS before."
      footer={
        <Link href="/login" className="inline-flex items-center gap-1.5 font-medium text-[var(--primary)] hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
        </Link>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {error && <AuthAlert>{error}</AuthAlert>}
        <div>
          <PasswordField
            label="New password"
            name="password"
            autoComplete="new-password"
            placeholder="New password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <PasswordStrength password={password} />
        </div>
        <PasswordField
          label="Confirm password"
          name="confirm"
          autoComplete="new-password"
          placeholder="Repeat the password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
        />
        <ShimmerButton type="submit" className="w-full gap-1.5" disabled={pending}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {pending ? 'Updating…' : 'Update password'}
        </ShimmerButton>
      </form>
    </AuthCard>
  )
}
