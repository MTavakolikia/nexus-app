import type { Metadata } from 'next'
import Link from 'next/link'
import { Accessibility, Palette, Sparkles } from 'lucide-react'
import { PageIntro } from '@/components/shared/page-intro'
import { Button } from '@/components/ui/button'
import { DesignSystemView } from '@/features/design-system/design-system-view'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  noIndex: true,
  title: 'Design System',
  description:
    'A living lab of NEXUS tokens, components, status semantics, motion and accessibility rules — documented inside the product.',
  path: '/dashboard/design-system',
  keywords: ['design system', 'design tokens', 'component library', 'accessibility', 'shadcn'],
})

export default function DesignSystemPage() {
  return (
    <div className="space-y-4">
      <PageIntro
        eyebrow="Engineering"
        title="A design language built for dense engineering data"
        description="Semantic tokens, color-blind-safe status pairs, keyboard-first controls and honest empty states — every rule visible in one lab."
        icon={<Palette className="h-3.5 w-3.5" />}
        highlights={['Semantic tokens', 'WCAG-aware status', 'Density & motion controls']}
        breadcrumb={[{ label: 'Workspace', href: '/dashboard' }, { label: 'Engineering' }, { label: 'Design System' }]}
        actions={
          <>
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href="/dashboard/about/technical"><Sparkles className="h-3.5 w-3.5" /> Technical Q&A</Link>
            </Button>
            <Button asChild size="sm" variant="ghost" className="gap-1.5">
              <Link href="/dashboard/about/case-study"><Accessibility className="h-3.5 w-3.5" /> Case study</Link>
            </Button>
          </>
        }
      />
      <DesignSystemView />
    </div>
  )
}
