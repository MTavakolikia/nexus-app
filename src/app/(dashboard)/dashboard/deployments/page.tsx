import type { Metadata } from 'next'
import Link from 'next/link'
import { Boxes, GitPullRequest, Rocket } from 'lucide-react'
import { PageIntro } from '@/components/shared/page-intro'
import { Button } from '@/components/ui/button'
import { DeploymentsView } from '@/features/deployments/deployments-views'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  noIndex: true,
  title: 'Deployment Center',
  description:
    'Track every deployment across environments with live pipeline stages, bundle deltas, change summaries and one-click rollbacks.',
  path: '/dashboard/deployments',
  keywords: ['deployments', 'CI/CD pipelines', 'rollbacks', 'release management', 'DORA'],
})

export default function DeploymentsPage() {
  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Platform"
        title="Ship with a complete, auditable delivery trail"
        description="Every pipeline stage, artifact and rollback in one timeline — streamed live over SSE so you always know where a release actually stands."
        icon={<Rocket className="h-3.5 w-3.5" />}
        highlights={['9-stage pipelines', 'Bundle size deltas', 'One-click rollback']}
        breadcrumb={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Platform' }, { label: 'Deployments' }]}
        actions={
          <>
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href="/dashboard/services"><Boxes className="h-3.5 w-3.5" /> Service catalog</Link>
            </Button>
            <Button asChild size="sm" variant="ghost" className="gap-1.5">
              <Link href="/dashboard/performance"><GitPullRequest className="h-3.5 w-3.5" /> Release performance</Link>
            </Button>
          </>
        }
      />
      <DeploymentsView />
    </div>
  )
}
