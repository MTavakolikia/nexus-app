import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Rss } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { pageMetadata } from '@/lib/seo'
import { CHANGELOG } from '@/lib/marketing-content'
import { AnimatedGradientText } from '@/components/ui/magicui/animated-gradient-text'
import { AnimatedShinyText } from '@/components/ui/magicui/animated-shiny-text'
import { BlurFade } from '@/components/ui/magicui/blur-fade'

export const metadata: Metadata = pageMetadata({
  title: 'Changelog',
  description: 'What shipped in NEXUS: authentication and account security, route-first product surfaces, grounded AI investigations and reliability workflows.',
  path: '/changelog',
  keywords: ['NEXUS changelog', 'product updates', 'release notes'],
})

export default function ChangelogPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="nexus-grid-bg pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <div className="relative mx-auto w-full max-w-4xl px-4 py-16 sm:px-6">
          <Badge variant="outline" className="gap-1.5 border-[color-mix(in_oklch,var(--primary)_45%,transparent)] px-2.5 py-1 text-[11px]">
            <Rss className="h-3 w-3 text-[var(--primary)]" />
            <AnimatedShinyText className="text-[var(--foreground)]">Changelog</AnimatedShinyText>
          </Badge>
          <h1 className="mt-4 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            <AnimatedGradientText colorFrom="var(--foreground)" colorTo="#38bdf8">What shipped</AnimatedGradientText>
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            Product and platform changes, in reverse chronological order. Every entry maps to something you can
            try in the workspace.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6">
        <div className="space-y-8">
          {CHANGELOG.map((entry, index) => (
            <BlurFade key={entry.version} delay={Math.min(index * 0.06, 0.3)}>
              <article className="relative border-l border-border/70 pl-6">
                <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-[var(--primary)]" />
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-semibold">v{entry.version}</h2>
                  <span className="text-[11px] text-muted-foreground">{entry.date}</span>
                </div>
                <h3 className="mt-1 text-lg font-semibold tracking-tight">{entry.title}</h3>
                <ul className="mt-3 space-y-1.5">
                  {entry.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[12.5px] text-muted-foreground">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--primary)]" /> {item}
                    </li>
                  ))}
                </ul>
              </article>
            </BlurFade>
          ))}
        </div>

        <div className="mt-12 rounded-xl border border-border/70 bg-card/40 p-6 text-center">
          <h2 className="text-lg font-semibold">Want to try the latest?</h2>
          <p className="mx-auto mt-2 max-w-md text-[13px] text-muted-foreground">
            Create a free account and explore the seeded workspace.
          </p>
          <Button asChild className="mt-4 gap-1.5">
            <Link href="/signup">Start free <ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </div>
      </section>
    </>
  )
}
