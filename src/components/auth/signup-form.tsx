'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Loader2 } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { ShimmerButton } from '@/components/ui/magicui/shimmer-button'
import { AuthAlert, AuthCard, AuthField, PasswordField, PasswordStrength } from './auth-ui'

export function SignupForm() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)

    if (!acceptTerms) {
      setError('Accept the terms of service and privacy policy to continue.')
      return
    }

    setPending(true)
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name, email, password, acceptTerms }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        const fieldError =
          json?.issues && typeof json.issues === 'object'
            ? (Object.values(json.issues).flat().find(Boolean) as string | undefined)
            : undefined
        setError(fieldError ?? (typeof json.error === 'string' ? json.error : 'Unable to create your account.'))
        return
      }
      if (json.verifyUrl) {
        try {
          window.localStorage.setItem('nexus:verify-url', json.verifyUrl)
        } catch {
          /* storage unavailable */
        }
      }
      router.replace('/dashboard?welcome=1')
      router.refresh()
    } catch {
      setError('Network error. Check your connection and try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthCard
      title="Create your account"
      description="Start with the seeded demo workspace, then make it your own."
      footer={
        <>
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-[var(--primary)] hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {error && <AuthAlert>{error}</AuthAlert>}

        <AuthField
          label="Full name"
          name="name"
          autoComplete="name"
          placeholder="Ada Lovelace"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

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

        <div>
          <PasswordField
            label="Password"
            name="password"
            autoComplete="new-password"
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <PasswordStrength password={password} />
          <p className="mt-1.5 text-[11px] text-muted-foreground">
            Use 12+ characters with at least one letter and one number.
          </p>
        </div>

        <div className="flex items-start gap-2">
          <Checkbox
            id="terms"
            checked={acceptTerms}
            onCheckedChange={(checked) => setAcceptTerms(checked === true)}
            className="mt-0.5"
          />
          <Label htmlFor="terms" className="text-[12px] font-normal leading-snug text-muted-foreground">
            I agree to the{' '}
            <Link href="/legal/terms" className="text-foreground underline underline-offset-2">terms of service</Link>{' '}
            and{' '}
            <Link href="/legal/privacy" className="text-foreground underline underline-offset-2">privacy policy</Link>.
          </Label>
        </div>

        <ShimmerButton type="submit" className="w-full gap-1.5" disabled={pending}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {pending ? 'Creating account…' : 'Create account'}
          {!pending && <ArrowRight className="h-3.5 w-3.5" />}
        </ShimmerButton>

        <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
          New accounts join the demo organisation as a Developer. An email verification link is generated
          in development.
        </p>
      </form>
    </AuthCard>
  )
}
