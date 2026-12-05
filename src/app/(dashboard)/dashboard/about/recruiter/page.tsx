import type { Metadata } from 'next'
import Link from 'next/link'
import { FileText, Presentation, Video } from 'lucide-react'
import { PageIntro } from '@/components/shared/page-intro'
import { Button } from '@/components/ui/button'
import { RecruiterView } from '@/features/company/company-views'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  noIndex: true,
  title: 'Recruiter Mode',
  description:
    'A 60-second tour of NEXUS: the product thinking, the nine integrated modules and the engineering decisions behind an AI-native internal developer platform.',
  path: '/dashboard/about/recruiter',
  keywords: ['recruiter mode', 'engineering portfolio', 'internal developer platform', 'AI engineering'],
})

export default function RecruiterPage() {
  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="About this project"
        title="The 60-second version of NEXUS"
        description="What the product does, which modules are real, and the senior engineering decisions that shaped it — for a fast but substantive walkthrough."
        icon={<Presentation className="h-3.5 w-3.5" />}
        highlights={['Nine integrated modules', 'Golden demo incident', 'Architecture over technology']}
        breadcrumb={[{ label: 'Workspace', href: '/dashboard' }, { label: 'About this project' }, { label: 'Recruiter Mode' }]}
        actions={
          <>
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href="/dashboard/about/case-study"><FileText className="h-3.5 w-3.5" /> Full case study</Link>
            </Button>
            <Button asChild size="sm" variant="ghost" className="gap-1.5">
              <Link href="/dashboard/about/technical"><Video className="h-3.5 w-3.5" /> Technical Q&A</Link>
            </Button>
          </>
        }
      />
      <RecruiterView />
    </div>
  )
}
