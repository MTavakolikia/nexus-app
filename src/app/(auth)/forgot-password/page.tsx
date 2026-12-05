import { Suspense } from 'react'
import type { Metadata } from 'next'
import { ForgotPasswordForm } from '@/components/auth/forgot-password-form'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Reset your password',
  description: 'Request a secure password reset link for your NEXUS account.',
  path: '/forgot-password',
  noIndex: true,
})

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-lg bg-muted/30" />}>
      <ForgotPasswordForm />
    </Suspense>
  )
}
