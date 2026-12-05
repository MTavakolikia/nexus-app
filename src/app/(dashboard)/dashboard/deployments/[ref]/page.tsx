import type { Metadata } from 'next'
import { DetailHeading } from '@/components/shared/page-intro'
import { DeploymentDetailView } from '@/features/deployments/deployments-views'
import { pageMetadata } from '@/lib/seo'

export async function generateMetadata({ params }: { params: Promise<{ ref: string }> }): Promise<Metadata> {
  const { ref } = await params
  return pageMetadata({
  noIndex: true,
    title: `${ref} — Deployment`,
    description: `Pipeline detail for deployment ${ref}: stages, tests, bundle size, commit, rollback history and linked incident.`,
    path: `/dashboard/deployments/${ref}`,
    keywords: ['deployment detail', ref, 'pipeline stages', 'rollback'],
  })
}

export default async function DeploymentDetailPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params
  return (
    <div className="space-y-4">
      <DetailHeading
        breadcrumb={[
          { label: 'Workspace', href: '/dashboard' },
          { label: 'Platform' },
          { label: 'Deployments', href: '/dashboard/deployments' },
          { label: ref },
        ]}
        title={ref}
        subtitle="Deployment detail"
      />
      <DeploymentDetailView ref_={ref} />
    </div>
  )
}
