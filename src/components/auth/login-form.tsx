'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowRight, Loader2, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { AuthAlert, AuthCard, AuthField, PasswordField } from './auth-ui'
import { ShimmerButton } from '@/components/ui/magicui/shimmer-button'
import type { DemoAccount } from '@/lib/demo-accounts'

const ROLE_META: Record<string, { label: string; className: string }> = {
  USER: { label: 'Read-only', className: 'border-slate-500/40 bg-slate-500/10 text-slate-400' },
  DEVELOPER: { label: 'Developer', className: 'border-sky-500/40 bg-sky-500/10 text-sky-400' },
  ENGINEER: { label: 'Engineer', className: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400' },
  TEAM_LEAD: { label: 'Team lead', className: 'border-teal-500/40 bg-teal-500/10 text-teal-400' },
  ADMIN: { label: 'Admin', className: 'border-violet-500/40 bg-violet-500/10 text-violet-400' },
  PLATFORM_ADMIN: { label: 'Platform admin', className: 'border-amber-500/40 bg-amber-500/10 text-amber-400' },
  SECURITY_ADMIN: { label: 'Security admin', className: 'border-rose-500/40 bg-rose-500/10 text-rose-400' },
  SUPER_ADMIN: { label: 'Super admin', className: 'border-orange-500/40 bg-orange-500/10 text-orange-400' },
}

function roleMeta(role: string) {
  return ROLE_META[role] ?? { label: role.replaceAll('_', ' ').toLowerCase(), className: 'border-border bg-muted text-muted-foreground' }
}

export function LoginForm({ demoAccounts = [] }: { demoAccounts?: DemoAccount[] }) {
  const router = useRouter()
  const search = useSearchParams()
  const nextParam = search.get('next')
  const next = nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)
  const busy = pending || pendingEmail !== null

  async function signIn(credentials: { email: string; password: string }) {
    setError(null)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ ...credentials, remember }),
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
    }
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setPending(true)
    await signIn({ email, password })
    setPending(false)
  }

  async function signInAs(account: DemoAccount) {
    setEmail(account.email)
    setPassword(account.password)
    setPendingEmail(account.email)
    await signIn({ email: account.email, password: account.password })
    setPendingEmail(null)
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

        <ShimmerButton type="submit" className="w-full gap-1.5" disabled={busy}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {pending ? 'Signing in…' : 'Sign in'}
          {!pending && <ArrowRight className="h-3.5 w-3.5" />}
        </ShimmerButton>
      </form>

      {demoAccounts.length > 0 ? (
        <div className="mt-6 rounded-lg border border-border/70 bg-muted/30 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <Sparkles className="h-3 w-3 text-[var(--primary)]" /> Test different access levels
          </div>
          <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
            One-click sign in to the seeded Acme workspace with each role. Configure the list with{' '}
            <span className="font-mono text-[10.5px]">DEMO_LOGIN_ACCOUNTS</span>.
          </p>
          <div className="mt-2 max-h-64 space-y-1 overflow-y-auto pr-0.5">
            {demoAccounts.map((account) => {
              const meta = roleMeta(account.role)
              const isPending = pendingEmail === account.email
              return (
                <button
                  key={account.email}
                  type="button"
                  disabled={busy}
                  onClick={() => signInAs(account)}
                  className="flex w-full items-center gap-2 rounded-md border border-border/60 bg-background/50 px-2.5 py-1.5 text-left transition-colors hover:border-[color-mix(in_oklch,var(--primary)_45%,transparent)] hover:bg-accent disabled:opacity-60"
                >
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--primary)]/80 text-[9px] font-semibold text-white"
                    aria-hidden
                  >
                    {account.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-medium">{account.name}</span>
                    <span className="block truncate font-mono text-[10px] text-muted-foreground">{account.email}</span>
                  </span>
                  <span className={`shrink-0 rounded-full border px-1.5 py-0.5 text-[9.5px] font-medium ${meta.className}`}>
                    {meta.label}
                  </span>
                  {isPending ? <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" /> : null}
                </button>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="mt-6 rounded-lg border border-border/70 bg-muted/30 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <Sparkles className="h-3 w-3 text-[var(--primary)]" /> Demo workspace
          </div>
          <p className="mt-1 text-[12px] text-muted-foreground">
            Explore the seeded Acme organisation with the primary team-lead account.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-2 h-8 w-full text-[12px]"
            onClick={() => {
              setEmail('mohammad@acme.dev')
              setPassword('nexus-demo')
              setError(null)
            }}
          >
            Use demo credentials
          </Button>
          <p className="mt-2 font-mono text-[10.5px] text-muted-foreground/80">
            mohammad@acme.dev · nexus-demo
          </p>
        </div>
      )}
    </AuthCard>
  )
}
