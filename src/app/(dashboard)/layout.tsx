import { Suspense } from 'react'
import { AppProviders } from '@/providers/app-providers'
import { AppShell } from '@/components/shell/app-shell'
import { CommandPalette } from '@/components/shell/command-palette'
import { RouteBridge } from '@/components/shell/route-bridge'
import { BootStatus } from '@/components/shell/boot-status'

/**
 * Shared chrome for every product route. Pages below stay Server Components so
 * their headings, copy and metadata are present in the initial HTML.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProviders>
      <Suspense fallback={null}>
        <RouteBridge />
      </Suspense>
      <BootStatus />
      <AppShell>{children}</AppShell>
      <CommandPalette />
    </AppProviders>
  )
}
