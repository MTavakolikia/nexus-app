import { Suspense } from 'react'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { LoginForm } from '@/components/auth/login-form'
import { getDemoAccounts } from '@/lib/demo-accounts'
import { getSession } from '@/lib/session'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Sign in',
  description: 'Sign in to NEXUS to manage services, deployments, observability and incidents from one control plane.',
  path: '/login',
  noIndex: true,
})

export default async function LoginPage() {
  // Authoritative check: a stale cookie must not bounce the user away from the
  // sign-in screen, but a real session should skip it.
  const session = await getSession()
  if (session) redirect('/dashboard')

  const demoAccounts = await getDemoAccounts()

  return (
    <Suspense fallback={<div className="h-72 animate-pulse rounded-lg bg-muted/30" />}>
      <LoginForm demoAccounts={demoAccounts} />
    </Suspense>
  )
}
