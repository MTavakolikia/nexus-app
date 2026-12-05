import type { Metadata } from 'next'
import Link from 'next/link'
import { BookOpen, FileText, MessagesSquare } from 'lucide-react'
import { PageIntro } from '@/components/shared/page-intro'
import { Button } from '@/components/ui/button'
import { CaseStudyView } from '@/features/company/company-views'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  noIndex: true,
  title: 'Case Study',
  description:
    'Why NEXUS exists, the tradeoffs behind its architecture, and how an AI-native engineering control plane was designed and shipped end to end.',
  path: '/dashboard/about/case-study',
  keywords: ['case study', 'engineering design', 'system design', 'internal developer platform'],
})

export default function CaseStudyPage() {
  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="About this project"
        title="The problem, the architecture and the tradeoffs"
        description="A written walkthrough of the product decisions behind NEXUS — from the disconnected-tooling problem to the server/client boundaries that keep it fast."
        icon={<FileText className="h-3.5 w-3.5" />}
        highlights={['Problem & goals', 'Architecture choices', 'What I would do next']}
        breadcrumb={[{ label: 'Workspace', href: '/dashboard' }, { label: 'About this project' }, { label: 'Case Study' }]}
        actions={
          <>
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href="/dashboard/about/adr"><BookOpen className="h-3.5 w-3.5" /> Read the ADRs</Link>
            </Button>
            <Button asChild size="sm" variant="ghost" className="gap-1.5">
              <Link href="/dashboard/about/technical"><MessagesSquare className="h-3.5 w-3.5" /> Technical Q&A</Link>
            </Button>
          </>
        }
      />
      <CaseStudyView />
    </div>
  )
}
