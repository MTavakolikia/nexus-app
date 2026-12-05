import type { Metadata } from 'next'
import Link from 'next/link'
import { BookOpen, MessagesSquare, Presentation } from 'lucide-react'
import { PageIntro } from '@/components/shared/page-intro'
import { Button } from '@/components/ui/button'
import { TechnicalView } from '@/features/company/company-views'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  noIndex: true,
  title: 'Technical Q&A',
  description:
    'Direct answers about NEXUS architecture, state management, SSE, AI tool design, RBAC and the tradeoffs behind each decision.',
  path: '/dashboard/about/technical',
  keywords: ['technical interview', 'system design Q&A', 'Next.js architecture', 'AI tool design'],
})

export default function TechnicalPage() {
  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="About this project"
        title="The engineering questions, answered directly"
        description="State boundaries, streaming, AI tool scoping, RBAC and performance — the decisions interviewers ask about, with the reasoning and the tradeoffs."
        icon={<MessagesSquare className="h-3.5 w-3.5" />}
        highlights={['Server/client boundaries', 'SSE vs WebSockets', 'AI tool architecture']}
        breadcrumb={[{ label: 'Workspace', href: '/dashboard' }, { label: 'About this project' }, { label: 'Technical Q&A' }]}
        actions={
          <>
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href="/dashboard/about/adr"><BookOpen className="h-3.5 w-3.5" /> ADRs</Link>
            </Button>
            <Button asChild size="sm" variant="ghost" className="gap-1.5">
              <Link href="/dashboard/about/recruiter"><Presentation className="h-3.5 w-3.5" /> Recruiter mode</Link>
            </Button>
          </>
        }
      />
      <TechnicalView />
    </div>
  )
}
