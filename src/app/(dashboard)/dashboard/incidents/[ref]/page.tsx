import type { Metadata } from 'next'
import { DetailHeading } from '@/components/shared/page-intro'
import { IncidentDetailView } from '@/features/incidents/incidents-views'
import { pageMetadata } from '@/lib/seo'

export async function generateMetadata({ params }: { params: Promise<{ ref: string }> }): Promise<Metadata> {
  const { ref } = await params
  return pageMetadata({
  noIndex: true,
    title: `${ref} — Incident`,
    description: `Incident ${ref}: severity, ownership, impact, live timeline, affected services and AI-generated postmortem.`,
    path: `/dashboard/incidents/${ref}`,
    keywords: ['incident detail', ref, 'incident timeline', 'postmortem', 'root cause'],
  })
}

export default async function IncidentDetailPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params
  return (
    <div className="space-y-4">
      <DetailHeading
        breadcrumb={[
          { label: 'Workspace', href: '/dashboard' },
          { label: 'Insights' },
          { label: 'Incidents', href: '/dashboard/incidents' },
          { label: ref },
        ]}
        title={ref}
        subtitle="Incident detail"
      />
      <IncidentDetailView ref_={ref} />
    </div>
  )
}
