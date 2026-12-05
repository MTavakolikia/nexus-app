import type { Metadata } from 'next'
import { Settings } from 'lucide-react'
import { PageIntro } from '@/components/shared/page-intro'
import { AccountSettings } from '@/components/settings/account-settings'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Account settings',
  description: 'Manage your NEXUS profile, password and active sessions.',
  path: '/dashboard/settings',
  noIndex: true,
})

export default function SettingsPage() {
  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Account"
        title="Your profile, security and sessions"
        description="Update how you appear across the workspace, rotate your password and revoke sessions you no longer recognise."
        icon={<Settings className="h-3.5 w-3.5" />}
        highlights={['Profile & title', 'Password rotation', 'Session revocation']}
        breadcrumb={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Account settings' }]}
      />
      <AccountSettings />
    </div>
  )
}
