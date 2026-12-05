import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { pageMetadata } from '@/lib/seo'
import { FEATURE_GROUPS } from '@/lib/marketing-content'

export const metadata: Metadata = pageMetadata({
  title: 'Features',
  description:
    'Delivery, observability, reliability, AI investigations and security in one control plane. Explore every NEXUS module and how they share context.',
  path: '/features',
  keywords: ['engineering platform features', 'deployment orchestration', 'observability', 'incident response', 'AI engineering assistant', 'RBAC'],
})

const HIGHLIGHTS = [
  'One service identity across every module',
  'Evidence-grounded AI with citations',
  'Server-enforced authorization',
  'Reversible, audited changes',
]

export default function FeaturesPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="nexus-grid-bg pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <Badge variant="outline" className="gap-1.5 border-[color-mix(in_oklch,var(--primary)_45%,transparent)] text-[11px] text-[var(--primary)]">
            <Sparkles className="h-3 w-3" /> Product
          </Badge>
          <h1 className="mt-4 max-w-3xl text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Everything you need to operate modern software
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
            NEXUS is not another dashboard. It is the shared context layer that makes your catalog, pipelines,
            telemetry and incidents reason together — with an AI assistant that shows its evidence.
          </p>
          <ul className="mt-7 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {HIGHLIGHTS.map((h) => (
              <li key={h} className="flex items-start gap-2 rounded-lg border border-border/60 bg-card/40 px-3 py-2.5 text-[12px]">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--success)]" /> {h}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <nav aria-label="Feature sections" className="border-b border-border/60 bg-card/20">
        <div className="mx-auto flex w-full max-w-6xl gap-1 overflow-x-auto px-4 py-2.5 sm:px-6">
          {FEATURE_GROUPS.map((group) => (
            <a
              key={group.id}
              href={`#${group.id}`}
              className="whitespace-nowrap rounded-md px-3 py-1.5 text-[12.5px] font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
            >
              {group.eyebrow}
            </a>
          ))}
        </div>
      </nav>

      {FEATURE_GROUPS.map((group, index) => (
        <section
          key={group.id}
          id={group.id}
          className={`scroll-mt-20 border-b border-border/60 ${index % 2 === 1 ? 'bg-card/20' : ''}`}
        >
          <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
                <group.icon className="h-3.5 w-3.5" /> {group.eyebrow}
              </div>
              <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight">{group.title}</h2>
              <p className="mt-3 text-[14.5px] leading-relaxed text-muted-foreground">{group.description}</p>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {group.features.map((feature) => (
                <div key={feature.title} className="rounded-xl border border-border/70 bg-card/40 p-5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-md border border-border/70 bg-muted/40 text-[var(--primary)]">
                    <feature.icon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3 text-[13.5px] font-semibold">{feature.title}</h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}

      <section className="mx-auto w-full max-w-4xl px-4 py-16 text-center sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">See the modules with real data</h2>
        <p className="mx-auto mt-3 max-w-lg text-[14px] leading-relaxed text-muted-foreground">
          The seeded demo workspace walks through a full incident: a deploy, a regression, a rollback and a
          generated postmortem.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Button asChild size="lg" className="h-10 gap-1.5 px-5 text-sm">
            <Link href="/signup">Start free <ArrowRight className="h-4 w-4" /></Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-10 px-5 text-sm">
            <Link href="/pricing">Compare plans</Link>
          </Button>
        </div>
      </section>
    </>
  )
}
