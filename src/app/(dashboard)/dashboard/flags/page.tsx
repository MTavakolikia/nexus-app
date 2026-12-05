import type { Metadata } from 'next'
import Link from 'next/link'
import { Flag, Rocket, ShieldCheck } from 'lucide-react'
import { PageIntro } from '@/components/shared/page-intro'
import { Button } from '@/components/ui/button'
import { FlagsView } from '@/features/flags/flags-view'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  noIndex: true,
  title: 'Feature Flags',
  description:
    'Progressive delivery with percentage rollouts, region and team targeting, and a complete who-changed-what audit trail.',
  path: '/dashboard/flags',
  keywords: ['feature flags', 'progressive delivery', 'canary release', 'rollout', 'audit trail'],
})

export default function FlagsPage() {
  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Platform"
        title="Decouple release from deploy — safely"
        description="Stage every rollout with percentage and targeting rules, watch adoption, and roll back a flag in one click with full audit history."
        icon={<Flag className="h-3.5 w-3.5" />}
        highlights={['Percentage rollouts', 'Region & team targeting', 'Immutable audit trail']}
        breadcrumb={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Platform' }, { label: 'Feature Flags' }]}
        actions={
          <>
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href="/dashboard/deployments"><Rocket className="h-3.5 w-3.5" /> Deployments</Link>
            </Button>
            <Button asChild size="sm" variant="ghost" className="gap-1.5">
              <Link href="/dashboard/security"><ShieldCheck className="h-3.5 w-3.5" /> Audit & security</Link>
            </Button>
          </>
        }
      />
      <FlagsView />
    </div>
  )
}
