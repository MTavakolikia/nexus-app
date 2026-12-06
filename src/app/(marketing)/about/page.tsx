import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Building2, Compass, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { pageMetadata } from '@/lib/seo'
import { STATS, TEAM, VALUES } from '@/lib/marketing-content'
import { AnimatedGradientText } from '@/components/ui/magicui/animated-gradient-text'
import { AnimatedShinyText } from '@/components/ui/magicui/animated-shiny-text'
import { BlurFade } from '@/components/ui/magicui/blur-fade'
import { MagicCard } from '@/components/ui/magicui/magic-card'
import { NumberTicker } from '@/components/ui/magicui/number-ticker'

export const metadata: Metadata = pageMetadata({
  title: 'About',
  description:
    'NEXUS is building the shared context layer for engineering teams: one control plane for delivery, observability, incidents and grounded AI. Meet the mission, values and team.',
  path: '/about',
  keywords: ['about NEXUS', 'engineering platform company', 'platform engineering mission', 'AI engineering team'],
})

const TIMELINE = [
  {
    year: '2024',
    title: 'The context gap',
    copy: 'After too many incidents that started with “which deploy changed this?”, we began prototyping a shared service identity across tools.',
  },
  {
    year: '2025',
    title: 'Nine modules, one identity',
    copy: 'Catalog, deployments, observability, performance, incidents, flags, security, analytics and an assistant converged on a single data model.',
  },
  {
    year: '2026',
    title: 'Grounded AI and real auth',
    copy: 'The assistant gained citations and guardrails, and the platform gained real authentication, RBAC, audit and account security.',
  },
]

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="nexus-grid-bg pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <Badge variant="outline" className="gap-1.5 border-[color-mix(in_oklch,var(--primary)_45%,transparent)] px-2.5 py-1 text-[11px]">
            <Compass className="h-3 w-3 text-[var(--primary)]" />
            <AnimatedShinyText className="text-[var(--foreground)]">About NEXUS</AnimatedShinyText>
          </Badge>
          <h1 className="mt-4 max-w-3xl text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            We think engineering tools should share a{' '}
            <AnimatedGradientText colorFrom="var(--primary)" colorTo="#38bdf8">brain</AnimatedGradientText>
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
            Modern teams run a dozen excellent tools that each know a fragment of the truth. NEXUS exists to join
            those fragments into one operational picture — and to let an AI assistant reason over it without
            inventing answers.
          </p>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.3fr_1fr] lg:py-20">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">Our mission</p>
          <h2 className="mt-3 text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
            Reduce the distance between a signal and the decision it should trigger
          </h2>
          <div className="mt-4 space-y-3 text-[14px] leading-relaxed text-muted-foreground">
            <p>
              Every engineering organisation already has the data it needs. What it lacks is correlation. A deploy
              lives in CI, a latency spike in APM, an incident in a pager tool and the explanation in a doc. By the
              time a responder assembles that story, customers have already felt the impact.
            </p>
            <p>
              NEXUS treats the service as the unit of context. Delivery, runtime, reliability and knowledge all
              attach to it. Humans get a coherent workspace; the assistant gets grounded evidence; leadership gets
              metrics that reflect reality rather than dashboard theatre.
            </p>
            <p>
              We are deliberate about trust: authorization is enforced on the server, the assistant cites its
              sources, and every consequential change is reversible and audited.
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card/40 p-6">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <Building2 className="h-3.5 w-3.5" /> At a glance
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-4">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="text-2xl font-semibold tracking-tight">
                  <NumberTicker value={stat.number} suffix={stat.suffix} decimalPlaces={stat.decimals} />
                </dt>
                <dd className="mt-0.5 text-[11.5px] leading-snug text-muted-foreground">{stat.label}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 border-t border-border/60 pt-4 text-[12px] leading-relaxed text-muted-foreground">
            Reference implementation · Next.js, Prisma, SQLite/Postgres, TanStack Query.
          </div>
        </div>
      </section>

      <section className="border-y border-border/60 bg-card/20">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-semibold tracking-tight">How we got here</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {TIMELINE.map((item, i) => (
              <BlurFade key={item.year} delay={i * 0.08} className="h-full">
                <div className="relative h-full rounded-xl border border-border/70 bg-background/40 p-5">
                  <div className="font-mono text-[11px] font-semibold text-[var(--primary)]">{item.year}</div>
                  <h3 className="mt-2 text-sm font-semibold">{item.title}</h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">{item.copy}</p>
                  <span className="absolute right-4 top-4 font-mono text-[10px] text-muted-foreground/40">0{i + 1}</span>
                </div>
              </BlurFade>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">Values</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">Principles we design against</h2>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {VALUES.map((value, index) => (
            <BlurFade key={value.title} delay={Math.min(index * 0.05, 0.25)} className="h-full">
              <MagicCard className="h-full" gradientSize={180}>
                <div className="p-5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-md border border-border/70 bg-muted/40 text-[var(--primary)]">
                    <value.icon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3 text-sm font-semibold">{value.title}</h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{value.description}</p>
                </div>
              </MagicCard>
            </BlurFade>
          ))}
        </div>
      </section>

      <section className="border-y border-border/60 bg-card/20">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">Team</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">Small team, senior scope</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
              Product engineering, platform reliability and security working in one loop.
            </p>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((member, index) => (
              <BlurFade key={member.name} delay={Math.min(index * 0.06, 0.24)} className="h-full">
                <div className="h-full rounded-xl border border-border/70 bg-background/40 p-5">
                  <span
                    className="flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold text-white"
                    style={{ background: member.color }}
                  >
                    {member.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                  </span>
                  <h3 className="mt-3 text-[13px] font-semibold">{member.name}</h3>
                  <p className="text-[11.5px] text-[var(--primary)]">{member.role}</p>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">{member.focus}</p>
                </div>
              </BlurFade>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-4xl px-4 py-16 text-center sm:px-6">
        <Sparkles className="mx-auto h-6 w-6 text-[var(--primary)]" />
        <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">Want the deep technical story?</h2>
        <p className="mx-auto mt-3 max-w-lg text-[14px] leading-relaxed text-muted-foreground">
          Explore the architecture decisions, the golden-path demo incident, or talk to us about your estate.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Button asChild size="lg" className="h-10 gap-1.5 px-5 text-sm">
            <Link href="/signup">Try the workspace <ArrowRight className="h-4 w-4" /></Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-10 px-5 text-sm">
            <Link href="/contact">Contact us</Link>
          </Button>
        </div>
      </section>
    </>
  )
}
