import { Suspense } from 'react'
import type { Metadata } from 'next'
import { VerifyEmailClient } from '@/components/auth/verify-email-client'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Verify your email',
  description: 'Confirm the email address on your NEXUS account.',
  path: '/verify-email',
  noIndex: true,
})

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="h-72 animate-pulse rounded-lg bg-muted/30" />}>
      <VerifyEmailClient />
    </Suspense>
  )
}
