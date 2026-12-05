import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { AppProviders } from '@/providers/app-providers'
import { AppShell } from '@/components/shell/app-shell'
import { CommandPalette } from '@/components/shell/command-palette'
import { RouteBridge } from '@/components/shell/route-bridge'
import { BootStatus } from '@/components/shell/boot-status'
import { EmailVerificationBanner } from '@/components/shell/verify-banner'
import { getSession } from '@/lib/session'

/**
 * Shared chrome for every authenticated product route. The session is validated
 * against the database here — never trust the cookie alone. Middleware performs
 * the fast redirect; this is the authoritative gate.
 */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  if (!session) redirect('/login?next=/dashboard')

  return (
    <AppProviders>
      <Suspense fallback={null}>
        <RouteBridge />
      </Suspense>
      <BootStatus />
      <EmailVerificationBanner />
      <AppShell>{children}</AppShell>
      <CommandPalette />
    </AppProviders>
  )
}
