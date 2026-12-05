'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowRight, Loader2, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { AuthAlert, AuthCard, AuthField, PasswordField } from './auth-ui'

const DEMO = { email: 'mohammad@acme.dev', password: 'nexus-demo' }

export function LoginForm() {
  const router = useRouter()
  const search = useSearchParams()
  const nextParam = search.get('next')
  const next = nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    setPending(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password, remember }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(typeof json.error === 'string' ? json.error : 'Unable to sign in right now.')
        return
      }
      router.replace(next)
      router.refresh()
    } catch {
      setError('Network error. Check your connection and try again.')
    } finally {
      setPending(false)
    }
  }

  function useDemo() {
    setEmail(DEMO.email)
    setPassword(DEMO.password)
    setError(null)
  }

  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to your engineering control plane."
      footer={
        <>
          New to NEXUS?{' '}
          <Link href="/signup" className="font-medium text-[var(--primary)] hover:underline">
            Create an account
          </Link>
        </>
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

        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          hint={
            <Link href="/forgot-password" className="text-[11px] font-medium text-[var(--primary)] hover:underline">
              Forgot password?
            </Link>
          }
          required
        />

        <div className="flex items-center gap-2">
          <Checkbox
            id="remember"
            checked={remember}
            onCheckedChange={(checked) => setRemember(checked === true)}
          />
          <Label htmlFor="remember" className="text-[12.5px] font-normal text-muted-foreground">
            Keep me signed in on this device
          </Label>
        </div>

        <Button type="submit" className="w-full gap-1.5" disabled={pending}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {pending ? 'Signing in…' : 'Sign in'}
          {!pending && <ArrowRight className="h-3.5 w-3.5" />}
        </Button>
      </form>

      <div className="mt-6 rounded-lg border border-border/70 bg-muted/30 p-3">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          <Sparkles className="h-3 w-3 text-[var(--primary)]" /> Demo workspace
        </div>
        <p className="mt-1 text-[12px] text-muted-foreground">
          Explore the seeded Acme organisation with a team-lead account.
        </p>
        <Button type="button" variant="outline" size="sm" className="mt-2 h-8 w-full text-[12px]" onClick={useDemo}>
          Use demo credentials
        </Button>
        <p className="mt-2 font-mono text-[10.5px] text-muted-foreground/80">
          {DEMO.email} · {DEMO.password}
        </p>
      </div>
    </AuthCard>
  )
}
