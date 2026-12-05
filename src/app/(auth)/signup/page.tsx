import { Suspense } from 'react'
import type { Metadata } from 'next'
import { SignupForm } from '@/components/auth/signup-form'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Create an account',
  description: 'Create a NEXUS account and get a unified service catalog, deployment pipeline, observability and incident workspace.',
  path: '/signup',
  noIndex: true,
})

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="h-[28rem] animate-pulse rounded-lg bg-muted/30" />}>
      <SignupForm />
    </Suspense>
  )
}
