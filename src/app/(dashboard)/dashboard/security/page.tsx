import type { Metadata } from 'next'
import Link from 'next/link'
import { Flag, ShieldCheck, Siren } from 'lucide-react'
import { PageIntro } from '@/components/shared/page-intro'
import { Button } from '@/components/ui/button'
import { SecurityView } from '@/features/security/security-productivity-views'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  noIndex: true,
  title: 'Security',
  description:
    'Vulnerabilities, security events and audit activity across the organisation, with server-enforced RBAC and clear ownership.',
  path: '/dashboard/security',
  keywords: ['security center', 'vulnerabilities', 'RBAC', 'audit log', 'compliance'],
})

export default function SecurityPage() {
  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Insights"
        title="Security posture with owners, not just findings"
        description="Prioritise vulnerabilities by exploitability and service tier, track audit activity and keep permissions enforced server-side."
        icon={<ShieldCheck className="h-3.5 w-3.5" />}
        highlights={['Critical → low triage', 'Eight RBAC roles', 'Immutable audit log']}
        breadcrumb={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Insights' }, { label: 'Security' }]}
        actions={
          <>
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href="/dashboard/flags"><Flag className="h-3.5 w-3.5" /> Feature flags</Link>
            </Button>
            <Button asChild size="sm" variant="ghost" className="gap-1.5">
              <Link href="/dashboard/incidents"><Siren className="h-3.5 w-3.5" /> Incidents</Link>
            </Button>
          </>
        }
      />
      <SecurityView />
    </div>
  )
}
