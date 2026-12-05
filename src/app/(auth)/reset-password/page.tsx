import { Suspense } from 'react'
import type { Metadata } from 'next'
import { ResetPasswordForm } from '@/components/auth/reset-password-form'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Choose a new password',
  description: 'Set a new password for your NEXUS account.',
  path: '/reset-password',
  noIndex: true,
})

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="h-72 animate-pulse rounded-lg bg-muted/30" />}>
      <ResetPasswordForm />
    </Suspense>
  )
}
