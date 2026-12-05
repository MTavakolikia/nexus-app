import type { Metadata } from 'next'
import Link from 'next/link'
import { Activity, Bot, Siren } from 'lucide-react'
import { PageIntro } from '@/components/shared/page-intro'
import { Button } from '@/components/ui/button'
import { IncidentsView } from '@/features/incidents/incidents-views'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  noIndex: true,
  title: 'Incidents',
  description:
    'Severity-routed incident response with a live timeline, correlated deployments, performance regressions and AI-drafted postmortems.',
  path: '/dashboard/incidents',
  keywords: ['incident management', 'incident response', 'postmortem', 'SEV', 'on-call'],
})

export default function IncidentsPage() {
  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Insights"
        title="Run incidents with evidence, not guesswork"
        description="Track severity, ownership and impact on one timeline, then turn the investigation into a postmortem with follow-ups already assigned."
        icon={<Siren className="h-3.5 w-3.5" />}
        highlights={['SEV-1 → SEV-4 routing', 'Linked deployments', 'AI postmortems']}
        breadcrumb={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Insights' }, { label: 'Incidents' }]}
        actions={
          <>
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href="/dashboard/observability"><Activity className="h-3.5 w-3.5" /> Observability</Link>
            </Button>
            <Button asChild size="sm" variant="ghost" className="gap-1.5">
              <Link href="/dashboard/assistant"><Bot className="h-3.5 w-3.5" /> AI investigation</Link>
            </Button>
          </>
        }
      />
      <IncidentsView />
    </div>
  )
}
