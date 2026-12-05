import type { Metadata } from 'next'
import Link from 'next/link'
import { Activity, Gauge, Timer } from 'lucide-react'
import { PageIntro } from '@/components/shared/page-intro'
import { Button } from '@/components/ui/button'
import { PerformanceView } from '@/features/performance/performance-view'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  noIndex: true,
  title: 'Performance',
  description:
    'Core Web Vitals per route, bundle budgets and regression detection tied to the deployments that caused them.',
  path: '/dashboard/performance',
  keywords: ['web performance', 'Core Web Vitals', 'LCP', 'INP', 'CLS', 'bundle size', 'regressions'],
})

export default function PerformancePage() {
  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Insights"
        title="Catch performance regressions before your users do"
        description="Route-level field data, bundle deltas and a regression feed that points straight at the release and the owner who can fix it."
        icon={<Gauge className="h-3.5 w-3.5" />}
        highlights={['LCP · INP · CLS', 'Bundle budgets', 'Release-linked regressions']}
        breadcrumb={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Insights' }, { label: 'Performance' }]}
        actions={
          <>
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href="/dashboard/deployments"><Timer className="h-3.5 w-3.5" /> Deployments</Link>
            </Button>
            <Button asChild size="sm" variant="ghost" className="gap-1.5">
              <Link href="/dashboard/observability"><Activity className="h-3.5 w-3.5" /> Observability</Link>
            </Button>
          </>
        }
      />
      <PerformanceView />
    </div>
  )
}
