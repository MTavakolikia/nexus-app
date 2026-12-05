import type { Metadata } from 'next'
import Link from 'next/link'
import { BookOpen, FileText, MessagesSquare } from 'lucide-react'
import { PageIntro } from '@/components/shared/page-intro'
import { Button } from '@/components/ui/button'
import { AdrView } from '@/features/company/company-views'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  noIndex: true,
  title: 'Architecture Decision Records',
  description:
    'The written memory of the engineering org: ADRs, runbooks, postmortems and guidelines with context, options, decisions and consequences.',
  path: '/dashboard/about/adr',
  keywords: ['ADR', 'architecture decision records', 'runbooks', 'postmortems', 'engineering guidelines'],
})

export default async function AdrPage({ searchParams }: { searchParams: Promise<{ doc?: string }> }) {
  const { doc } = await searchParams
  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="About this project"
        title="Every important decision, written down"
        description="ADRs, runbooks and postmortems that record the problem, the options considered and the consequences — searchable from anywhere in the app."
        icon={<BookOpen className="h-3.5 w-3.5" />}
        highlights={['9 architecture decisions', 'Runbooks & postmortems', 'Searchable knowledge base']}
        breadcrumb={[{ label: 'Workspace', href: '/dashboard' }, { label: 'About this project' }, { label: 'ADRs' }]}
        actions={
          <>
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href="/dashboard/about/case-study"><FileText className="h-3.5 w-3.5" /> Case study</Link>
            </Button>
            <Button asChild size="sm" variant="ghost" className="gap-1.5">
              <Link href="/dashboard/about/technical"><MessagesSquare className="h-3.5 w-3.5" /> Technical Q&A</Link>
            </Button>
          </>
        }
      />
      <AdrView docId={doc} />
    </div>
  )
}
