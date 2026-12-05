import type { Metadata } from 'next'
import { DetailHeading } from '@/components/shared/page-intro'
import { ServiceDetailView } from '@/features/services/services-views'
import { pageMetadata } from '@/lib/seo'

function humanize(slug: string) {
  return slug.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  return pageMetadata({
  noIndex: true,
    title: `${humanize(slug)} — Service`,
    description: `${humanize(slug)} service detail: ownership, health, deployments, observability, incidents and dependencies in the NEXUS engineering control plane.`,
    path: `/dashboard/services/${slug}`,
    keywords: ['service detail', humanize(slug), 'service health', 'deployments', 'observability'],
  })
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return (
    <div className="space-y-4">
      <DetailHeading
        breadcrumb={[
          { label: 'Workspace', href: '/dashboard' },
          { label: 'Platform' },
          { label: 'Services', href: '/dashboard/services' },
          { label: slug },
        ]}
        title={slug}
        subtitle="Service workspace"
      />
      <ServiceDetailView slug={slug} />
    </div>
  )
}
