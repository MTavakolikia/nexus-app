'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { AlertCircle, CheckCircle2, Loader2, MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AuthCard } from './auth-ui'

type State = 'working' | 'success' | 'error' | 'missing'

export function VerifyEmailClient() {
  const search = useSearchParams()
  const token = search.get('token') ?? ''
  const [state, setState] = useState<State>(token ? 'working' : 'missing')
  const [message, setMessage] = useState<string | null>(null)
  const started = useRef(false)

  useEffect(() => {
    if (!token || started.current) return
    started.current = true
    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch('/api/auth/verify-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ token }),
        })
        const json = await res.json().catch(() => ({}))
        if (cancelled) return
        if (!res.ok) {
          setState('error')
          setMessage(typeof json.error === 'string' ? json.error : 'This verification link is invalid or has expired.')
          return
        }
        setState('success')
      } catch {
        if (!cancelled) {
          setState('error')
          setMessage('Network error. Please try again.')
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [token])

  const copy = {
    working: {
      title: 'Verifying your email',
      description: 'One moment while we confirm this address with your account.',
    },
    success: {
      title: 'Email verified',
      description: 'Your address is confirmed. Account recovery and security alerts are now enabled.',
    },
    error: {
      title: 'Verification failed',
      description: 'This link may have expired or already been used.',
    },
    missing: {
      title: 'Verification link required',
      description: 'Open the verification link from your inbox to confirm this email address.',
    },
  }[state]

  return (
    <AuthCard title={copy.title} description={copy.description}>
      <div className="flex flex-col items-center rounded-lg border border-border/70 bg-muted/30 px-5 py-9 text-center">
        {state === 'working' && (
          <>
            <Loader2 className="h-6 w-6 animate-spin text-[var(--primary)]" />
            <p className="mt-3 text-sm text-muted-foreground">Confirming…</p>
          </>
        )}
        {state === 'success' && (
          <>
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[color-mix(in_oklch,var(--success)_15%,transparent)] text-[var(--success)]">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <p className="mt-3 text-sm font-medium">Verified</p>
            <Button asChild className="mt-4">
              <Link href="/dashboard">Go to the dashboard</Link>
            </Button>
          </>
        )}
        {state === 'error' && (
          <>
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[color-mix(in_oklch,var(--destructive)_15%,transparent)] text-[var(--destructive)]">
              <AlertCircle className="h-5 w-5" />
            </span>
            <p className="mt-3 max-w-xs text-[12.5px] leading-relaxed text-muted-foreground">{message}</p>
            <Button asChild variant="outline" className="mt-4">
              <Link href="/login">Back to sign in</Link>
            </Button>
          </>
        )}
        {state === 'missing' && (
          <>
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <MailCheck className="h-5 w-5" />
            </span>
            <p className="mt-3 max-w-xs text-[12.5px] leading-relaxed text-muted-foreground">
              Sign in and use the “Resend” prompt to get a fresh link.
            </p>
            <Button asChild className="mt-4">
              <Link href="/login">Sign in</Link>
            </Button>
          </>
        )}
      </div>
    </AuthCard>
  )
}
