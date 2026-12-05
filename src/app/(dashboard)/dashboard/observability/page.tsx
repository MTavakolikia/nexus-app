import type { Metadata } from 'next'
import Link from 'next/link'
import { Activity, Gauge, Siren } from 'lucide-react'
import { PageIntro } from '@/components/shared/page-intro'
import { Button } from '@/components/ui/button'
import { ObservabilityView } from '@/features/observability/observability-view'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  noIndex: true,
  title: 'Observability',
  description:
    'Correlate metrics, structured logs and distributed traces across services. Search by request ID and jump from a spike to the exact span.',
  path: '/dashboard/observability',
  keywords: ['observability', 'metrics', 'logs', 'distributed tracing', 'SLO', 'p95 latency'],
})

export default function ObservabilityPage() {
  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Insights"
        title="Metrics, logs and traces that tell one story"
        description="Start with a latency or error signal, then follow the same request across services and spans without opening five different tools."
        icon={<Activity className="h-3.5 w-3.5" />}
        highlights={['Request correlation', 'Bottleneck detection', 'Structured log search']}
        breadcrumb={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Insights' }, { label: 'Observability' }]}
        actions={
          <>
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href="/dashboard/performance"><Gauge className="h-3.5 w-3.5" /> Web performance</Link>
            </Button>
            <Button asChild size="sm" variant="ghost" className="gap-1.5">
              <Link href="/dashboard/incidents"><Siren className="h-3.5 w-3.5" /> Incidents</Link>
            </Button>
          </>
        }
      />
      <ObservabilityView />
    </div>
  )
}
