import type { Metadata } from 'next'
import Link from 'next/link'
import { Boxes, Network, ShieldCheck } from 'lucide-react'
import { PageIntro } from '@/components/shared/page-intro'
import { Button } from '@/components/ui/button'
import { ServicesView } from '@/features/services/services-views'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  noIndex: true,
  title: 'Service Catalog',
  description:
    'Browse every service with ownership, health, SLOs, dependency links and delivery posture. The searchable source of truth for your engineering organisation.',
  path: '/dashboard/services',
  keywords: ['service catalog', 'service ownership', 'SLOs', 'microservices', 'developer portal'],
})

export default function ServicesPage() {
  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Platform"
        title="Every service, owner and dependency in one catalog"
        description="Search the estate, inspect 7-day health and jump straight into a service's deployment, observability and incident history."
        icon={<Boxes className="h-3.5 w-3.5" />}
        highlights={['Ownership and on-call', '7-day error rate and p95', 'Dependency neighbours']}
        breadcrumb={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Platform' }, { label: 'Services' }]}
        actions={
          <>
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href="/dashboard/architecture"><Network className="h-3.5 w-3.5" /> Architecture graph</Link>
            </Button>
            <Button asChild size="sm" variant="ghost" className="gap-1.5">
              <Link href="/dashboard/security"><ShieldCheck className="h-3.5 w-3.5" /> Security posture</Link>
            </Button>
          </>
        }
      />
      <ServicesView />
    </div>
  )
}
