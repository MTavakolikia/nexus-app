import type { Metadata } from 'next'
import Link from 'next/link'
import { Boxes, Network, Siren } from 'lucide-react'
import { PageIntro } from '@/components/shared/page-intro'
import { Button } from '@/components/ui/button'
import { ArchitectureView } from '@/features/architecture/architecture-view'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  noIndex: true,
  title: 'Architecture',
  description:
    'Interactive service dependency graph with blast-radius highlighting. Click a node to inspect its stack, owner and downstream impact.',
  path: '/dashboard/architecture',
  keywords: ['architecture graph', 'service dependencies', 'blast radius', 'topology', 'microservices'],
})

export default function ArchitecturePage() {
  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Platform"
        title="See what breaks before you change it"
        description="Explore the live service topology, trace dependencies and highlight the blast radius of a node before the next deploy or incident."
        icon={<Network className="h-3.5 w-3.5" />}
        highlights={['Interactive topology', 'Blast-radius focus', 'Tech-stack overlays']}
        breadcrumb={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Platform' }, { label: 'Architecture' }]}
        actions={
          <>
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href="/dashboard/services"><Boxes className="h-3.5 w-3.5" /> Services</Link>
            </Button>
            <Button asChild size="sm" variant="ghost" className="gap-1.5">
              <Link href="/dashboard/incidents"><Siren className="h-3.5 w-3.5" /> Incidents</Link>
            </Button>
          </>
        }
      />
      <ArchitectureView />
    </div>
  )
}
