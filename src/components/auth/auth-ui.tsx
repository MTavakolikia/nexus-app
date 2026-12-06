'use client'

import Link from 'next/link'
import { forwardRef, useState } from 'react'
import { AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { BlurFade } from '@/components/ui/magicui/blur-fade'

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'flex h-7 w-7 items-center justify-center rounded-md bg-[var(--primary)] font-mono text-[13px] font-bold text-[var(--primary-foreground)]',
        className,
      )}
      aria-hidden
    >
      N
    </span>
  )
}

export function AuthCard({
  title,
  description,
  children,
  footer,
}: {
  title: string
  description: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  return (
    <BlurFade className="w-full" yOffset={10}>
      <Link href="/" className="mb-8 inline-flex items-center gap-2.5 lg:hidden">
        <BrandMark />
        <span className="text-sm font-semibold tracking-tight">NEXUS</span>
      </Link>
      <h1 className="text-balance text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</p>
      <div className="mt-7">{children}</div>
      {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
    </BlurFade>
  )
}

export function FieldError({ children }: { children?: React.ReactNode }) {
  if (!children) return null
  return <p className="mt-1.5 text-[11px] font-medium text-[var(--destructive)]">{children}</p>
}

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: React.ReactNode
  error?: string
}

export const AuthField = forwardRef<HTMLInputElement, FieldProps>(function AuthField(
  { label, hint, error, id, className, ...props },
  ref,
) {
  const inputId = id ?? props.name
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <Label htmlFor={inputId} className="text-[12.5px] font-medium">{label}</Label>
        {hint}
      </div>
      <Input
        ref={ref}
        id={inputId}
        className={cn('h-9 text-sm', error && 'border-[var(--destructive)] focus-visible:ring-[var(--destructive)]', className)}
        aria-invalid={Boolean(error)}
        {...props}
      />
      <FieldError>{error}</FieldError>
    </div>
  )
})

interface PasswordFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: React.ReactNode
  error?: string
}

export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(function PasswordField(
  { label, hint, error, id, className, ...props },
  ref,
) {
  const [visible, setVisible] = useState(false)
  const inputId = id ?? props.name
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <Label htmlFor={inputId} className="text-[12.5px] font-medium">{label}</Label>
        {hint}
      </div>
      <div className="relative">
        <Input
          ref={ref}
          id={inputId}
          type={visible ? 'text' : 'password'}
          className={cn('h-9 pr-9 text-sm', error && 'border-[var(--destructive)] focus-visible:ring-[var(--destructive)]', className)}
          aria-invalid={Boolean(error)}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-0 top-0 flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
          aria-label={visible ? 'Hide password' : 'Show password'}
          tabIndex={-1}
        >
          {visible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
        </button>
      </div>
      <FieldError>{error}</FieldError>
    </div>
  )
})

export function AuthAlert({
  variant = 'error',
  children,
}: {
  variant?: 'error' | 'success' | 'info'
  children: React.ReactNode
}) {
  const Icon = variant === 'success' ? CheckCircle2 : AlertCircle
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-2 rounded-md border px-3 py-2.5 text-[12.5px] leading-snug',
        variant === 'error' &&
          'border-[color-mix(in_oklch,var(--destructive)_45%,transparent)] bg-[color-mix(in_oklch,var(--destructive)_10%,transparent)] text-[var(--destructive)]',
        variant === 'success' &&
          'border-[color-mix(in_oklch,var(--success)_45%,transparent)] bg-[color-mix(in_oklch,var(--success)_10%,transparent)] text-[var(--success)]',
        variant === 'info' && 'border-border bg-muted/40 text-muted-foreground',
      )}
    >
      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  )
}

export function PasswordStrength({ password }: { password: string }) {
  const { score, label } = strength(password)
  if (!password) return null
  return (
    <div className="mt-2">
      <div className="flex gap-1" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={cn(
              'h-1 flex-1 rounded-full transition-colors',
              i < score
                ? score <= 1
                  ? 'bg-[var(--destructive)]'
                  : score === 2
                    ? 'bg-[var(--warning)]'
                    : 'bg-[var(--success)]'
                : 'bg-muted',
            )}
          />
        ))}
      </div>
      <p className="mt-1.5 text-[11px] text-muted-foreground">
        Password strength: <span className="font-medium text-foreground/80">{label}</span>
      </p>
    </div>
  )
}

function strength(password: string): { score: number; label: string } {
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password) && /[^a-zA-Z0-9]/.test(password)) score++
  return { score, label: ['Too short', 'Weak', 'Fair', 'Good', 'Strong'][score] }
}
