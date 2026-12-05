import type { Metadata } from 'next'
import Link from 'next/link'
import { Rocket, TrendingUp } from 'lucide-react'
import { PageIntro } from '@/components/shared/page-intro'
import { Button } from '@/components/ui/button'
import { ProductivityView } from '@/features/security/security-productivity-views'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  noIndex: true,
  title: 'Productivity & DORA',
  description:
    'Deployment frequency, lead time, change failure rate and MTTR computed from real delivery data, with trends by team.',
  path: '/dashboard/productivity',
  keywords: ['DORA metrics', 'developer productivity', 'lead time', 'change failure rate', 'MTTR'],
})

export default function ProductivityPage() {
  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Insights"
        title="Measure delivery health, not activity"
        description="DORA metrics computed from real deployments and incidents, so improvements are visible and regressions are caught early."
        icon={<TrendingUp className="h-3.5 w-3.5" />}
        highlights={['Deployment frequency', 'Lead time for change', 'CFR & MTTR']}
        breadcrumb={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Insights' }, { label: 'Productivity' }]}
        actions={
          <Button asChild size="sm" variant="outline" className="gap-1.5">
            <Link href="/dashboard/deployments"><Rocket className="h-3.5 w-3.5" /> Deployments</Link>
          </Button>
        }
      />
      <ProductivityView />
    </div>
  )
}
