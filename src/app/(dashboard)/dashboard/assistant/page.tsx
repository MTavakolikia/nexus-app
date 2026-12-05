import type { Metadata } from 'next'
import Link from 'next/link'
import { BookOpen, Bot, Network } from 'lucide-react'
import { PageIntro } from '@/components/shared/page-intro'
import { Button } from '@/components/ui/button'
import { AssistantView } from '@/features/assistant/assistant-view'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  noIndex: true,
  title: 'AI Engineering Assistant',
  description:
    'Ask an AI copilot grounded in live service, deployment, observability and incident data. Scoped tools, activity traces and citations — not a generic chatbot.',
  path: '/dashboard/assistant',
  keywords: ['AI engineering assistant', 'AI copilot', 'tool calling', 'RAG', 'incident investigation'],
})

export default function AssistantPage() {
  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Engineering"
        title="An assistant that investigates with your real platform data"
        description="Grounded in services, deployments, metrics, traces and incidents. Every answer shows the tools it used and the evidence behind it."
        icon={<Bot className="h-3.5 w-3.5" />}
        highlights={['Scoped tool access', 'Visible activity trace', 'Confirmation-gated actions']}
        breadcrumb={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Engineering' }, { label: 'AI Assistant' }]}
        actions={
          <>
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href="/dashboard/architecture"><Network className="h-3.5 w-3.5" /> Architecture</Link>
            </Button>
            <Button asChild size="sm" variant="ghost" className="gap-1.5">
              <Link href="/dashboard/about/adr"><BookOpen className="h-3.5 w-3.5" /> Design decisions</Link>
            </Button>
          </>
        }
      />
      <AssistantView />
    </div>
  )
}
