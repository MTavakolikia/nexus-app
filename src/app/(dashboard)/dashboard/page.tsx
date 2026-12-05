import type { Metadata } from 'next'
import Link from 'next/link'
import { Activity, ArrowRight, Bot, Rocket } from 'lucide-react'
import { PageIntro } from '@/components/shared/page-intro'
import { Button } from '@/components/ui/button'
import { OverviewView } from '@/features/overview/overview-view'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = {
  ...pageMetadata({
  noIndex: true,
    title: 'NEXUS — AI-Native Engineering Control Plane',
    description:
      'One control plane for your services, deployments, observability, incidents, feature flags and AI investigations. Build. Ship. Observe. Improve.',
    path: '/dashboard',
    keywords: ['engineering control plane', 'internal developer platform', 'AI engineering assistant'],
  }),
  title: { absolute: 'NEXUS — AI-Native Engineering Control Plane' },
  openGraph: {
    title: 'NEXUS — AI-Native Engineering Control Plane',
    description: 'Build. Ship. Observe. Improve. AI-native infrastructure for modern engineering teams.',
    url: '/dashboard',
    siteName: 'NEXUS',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NEXUS — AI-Native Engineering Control Plane',
    description: 'Build. Ship. Observe. Improve.',
  },
}

export default function OverviewPage() {
  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Engineering control plane"
        title="Build, ship and observe with total context"
        description="NEXUS connects delivery, runtime and incident data so your team can answer “what changed, what broke and what to do next” from a single surface."
        icon={<Activity className="h-3.5 w-3.5" />}
        highlights={['DORA + SLO health', 'Live deployment pipelines', 'AI investigations with citations']}
        breadcrumb={[{ label: 'Workspace' }, { label: 'Overview' }]}
        actions={
          <>
            <Button asChild size="sm" className="gap-1.5">
              <Link href="/dashboard/assistant"><Bot className="h-3.5 w-3.5" /> Ask the assistant</Link>
            </Button>
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href="/dashboard/deployments"><Rocket className="h-3.5 w-3.5" /> View deployments <ArrowRight className="h-3 w-3" /></Link>
            </Button>
          </>
        }
      />
      <OverviewView />
    </div>
  )
}
