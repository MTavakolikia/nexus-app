import { Suspense } from 'react'
import type { Metadata } from 'next'
import { LoginForm } from '@/components/auth/login-form'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Sign in',
  description: 'Sign in to NEXUS to manage services, deployments, observability and incidents from one control plane.',
  path: '/login',
  noIndex: true,
})

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-72 animate-pulse rounded-lg bg-muted/30" />}>
      <LoginForm />
    </Suspense>
  )
}
