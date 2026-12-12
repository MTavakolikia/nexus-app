import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'
import {
  Activity, ArrowRight, Bot, CheckCircle2, ChevronRight, Gauge, Play,
  Rocket, ShieldCheck, Siren, Sparkles, Star,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion'
import { pageMetadata } from '@/lib/seo'
import { FAQS, MODULES, STATS, TRUSTED_BY } from '@/lib/marketing-content'
import { AnimatedGradientText } from '@/components/ui/magicui/animated-gradient-text'
import { AnimatedShinyText } from '@/components/ui/magicui/animated-shiny-text'
import { BlurFade } from '@/components/ui/magicui/blur-fade'
import { BorderBeam } from '@/components/ui/magicui/border-beam'
import { MagicCard } from '@/components/ui/magicui/magic-card'
import { Marquee } from '@/components/ui/magicui/marquee'
import { Meteors } from '@/components/ui/magicui/meteors'
import { NumberTicker } from '@/components/ui/magicui/number-ticker'
import { RetroGrid } from '@/components/ui/magicui/retro-grid'
import { WordRotate } from '@/components/ui/magicui/word-rotate'

export const metadata: Metadata = pageMetadata({
  title: 'NEXUS — AI-Native Engineering Control Plane',
  description:
    'NEXUS unifies your service catalog, deployments, observability, performance, incidents, feature flags and an AI assistant that cites its evidence. Build, ship, observe and improve from one control plane.',
  path: '/',
  keywords: ['engineering control plane', 'internal developer platform', 'AI engineering assistant', 'observability', 'incident management'],
})

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((faq) => ({
    '@type': 'Question',
    name: faq.q,
    acceptedAnswer: { '@type': 'Answer', text: faq.a },
  })),
}

export default async function HomePage() {
  const nonce = (await headers()).get('x-nonce') ?? undefined
  return (
    <>
      <script
        type="application/ld+json"
        nonce={nonce}
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="nexus-grid-bg pointer-events-none absolute inset-0 opacity-50" aria-hidden />
        <Meteors number={20} className="opacity-40" />
        <div
          className="pointer-events-none absolute left-1/2 top-0 h-[28rem] w-[42rem] -translate-x-1/2 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(ellipse, color-mix(in oklch, var(--primary) 60%, transparent), transparent 70%)' }}
          aria-hidden
        />
        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pb-16 pt-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pb-24 lg:pt-24">
          <div>
            <Badge variant="outline" className="gap-1.5 border-[color-mix(in_oklch,var(--primary)_45%,transparent)] bg-[color-mix(in_oklch,var(--primary)_8%,transparent)] px-2.5 py-1 text-[11px] font-medium">
              <Sparkles className="h-3 w-3 text-[var(--primary)]" />
              <AnimatedShinyText className="text-[var(--foreground)]">AI-native engineering control plane</AnimatedShinyText>
            </Badge>
            <h1 className="mt-5 text-balance text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem]">
              Know what changed, what broke, and{' '}
              <AnimatedGradientText colorFrom="var(--primary)" colorTo="#8b5cf6">
                what to do next.
              </AnimatedGradientText>
            </h1>
            <p className="mt-5 max-w-xl text-pretty text-[15px] leading-relaxed text-muted-foreground">
              NEXUS connects delivery, runtime and incident context around a single service identity — so
              engineers and an evidence-grounded AI assistant can move from symptom to fix without switching tools.
            </p>
            <p className="mt-3 flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--success)] opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--success)]" />
              </span>
              Live context for{' '}
              <WordRotate
                words={['deployments', 'observability', 'incidents', 'AI investigations', 'feature flags']}
                className="font-medium text-foreground"
              />
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <Button asChild size="lg" className="h-10 gap-1.5 px-5 text-sm">
                <Link href="/signup">
                  Start free <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-10 gap-1.5 px-5 text-sm">
                <Link href="/contact?topic=demo">
                  <Play className="h-3.5 w-3.5" /> Book a demo
                </Link>
              </Button>
            </div>
            <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-muted-foreground">
              <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-[var(--success)]" /> No credit card</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-[var(--success)]" /> Seeded demo workspace</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-[var(--success)]" /> Open architecture</span>
            </p>
          </div>

          <BlurFade delay={0.15} yOffset={14}>
            <ProductPreview />
          </BlurFade>
        </div>

        <div className="relative border-t border-border/60 bg-card/20">
          <div className="mx-auto flex w-full max-w-6xl items-center gap-6 px-4 py-5 sm:px-6">
            <span className="shrink-0 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground/60">
              Trusted by platform teams at
            </span>
            <Marquee
              duration={26}
              className="[mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
            >
              {TRUSTED_BY.map((name) => (
                <span key={name} className="text-sm font-semibold tracking-tight text-muted-foreground/50">{name}</span>
              ))}
            </Marquee>
          </div>
        </div>
      </section>

      {/* Modules */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <BlurFade className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">One control plane</p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Nine modules that finally share context
          </h2>
          <p className="mt-3 text-[14.5px] leading-relaxed text-muted-foreground">
            Every module writes to the same service identity, so a deploy, a trace and an incident are three views
            of one story instead of three disconnected tools.
          </p>
        </BlurFade>

        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((module, index) => (
            <BlurFade key={module.key} delay={Math.min(index * 0.04, 0.28)} className="h-full">
              <MagicCard className="h-full" gradientSize={200}>
                <Link href={module.href} className="group block p-5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border/70 bg-muted/40 text-[var(--primary)]">
                    <module.icon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3 flex items-center gap-1 text-sm font-semibold">
                    {module.title}
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{module.description}</p>
                  <ul className="mt-3 space-y-1">
                    {module.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-center gap-1.5 text-[11.5px] text-muted-foreground/80">
                        <span className="h-1 w-1 rounded-full bg-[var(--primary)]" /> {bullet}
                      </li>
                    ))}
                  </ul>
                </Link>
              </MagicCard>
            </BlurFade>
          ))}
        </div>
      </section>

      {/* Showcase */}
      <section className="border-y border-border/60 bg-card/20">
        <div className="mx-auto grid w-full max-w-6xl gap-14 px-4 py-16 sm:px-6 lg:py-24">
          <ShowcaseRow
            eyebrow="Delivery"
            title="Every change attributable, reversible and visible"
            copy="Follow a release from commit to production with live pipeline stages, bundle diffs and one-click rollback. When something regresses, the next step is already in context."
            icon={Rocket}
            points={['Live pipeline stages with logs', 'One-click rollback to any good release', 'Bundle, version and flag diffs']}
            href="/features#delivery"
            visual={<PipelineVisual />}
          />
          <ShowcaseRow
            reverse
            eyebrow="Observability"
            title="From a p95 spike to the exact slow span"
            copy="Metrics, logs and traces share the service identity, and real-user Web Vitals are tied to the releases that moved them. Triage starts with an answer, not a dashboard tour."
            icon={Activity}
            points={['Correlated metrics, logs and traces', 'Core Web Vitals per route', 'Automatic regression detection']}
            href="/features#observability"
            visual={<MetricsVisual />}
          />
          <ShowcaseRow
            eyebrow="AI assistant"
            title="Investigations that cite their evidence"
            copy="Ask what broke and get a ranked hypothesis with links to the deployment, metric window and runbook. The assistant recommends; humans approve writes through RBAC-enforced APIs."
            icon={Bot}
            points={['Grounded in catalog, deploys and docs', 'Inline citations for every claim', 'Runbook-aware, read-only by default']}
            href="/features#ai"
            visual={<AssistantVisual />}
          />
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <BlurFade>
          <div className="relative grid gap-3 overflow-hidden rounded-2xl border border-border/70 bg-gradient-to-b from-card/60 to-card/20 p-6 sm:grid-cols-2 lg:grid-cols-4 lg:p-8">
            <BorderBeam size={280} duration={18} colorFrom="#5eead4" colorTo="#8b5cf6" />
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center lg:text-left">
                <div className="text-3xl font-semibold tracking-tight text-foreground">
                  <NumberTicker
                    value={stat.number}
                    suffix={stat.suffix}
                    decimalPlaces={stat.decimals}
                    duration={1.6}
                  />
                </div>
                <div className="mt-1 text-[12px] text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </BlurFade>
        <p className="mt-2 text-center text-[10.5px] text-muted-foreground/60">
          Illustrative outcomes from the reference implementation.
        </p>
      </section>

      {/* Testimonial */}
      <section className="border-y border-border/60 bg-card/20">
        <BlurFade className="mx-auto w-full max-w-4xl px-4 py-16 text-center sm:px-6">
          <div className="mx-auto flex w-fit items-center gap-0.5 text-[var(--warning)]" aria-label="5 out of 5">
            {[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}
          </div>
          <blockquote className="mt-5 text-balance text-xl font-medium leading-relaxed tracking-tight sm:text-2xl">
            “The assistant already knew which deploy introduced the regression. We went from a 48-minute
            scramble to an 11-minute fix, and the postmortem wrote itself.”
          </blockquote>
          <div className="mt-5 flex items-center justify-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f59e0b] text-[11px] font-semibold text-black">SC</span>
            <div className="text-left">
              <div className="text-[12.5px] font-medium">Sarah Chen</div>
              <div className="text-[11px] text-muted-foreground">Platform Engineering · Acme</div>
            </div>
          </div>
        </BlurFade>
      </section>

      {/* FAQ */}
      <section className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
        <BlurFade className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">Questions</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">Answers before you sign up</h2>
        </BlurFade>
        <Accordion type="single" collapsible className="mt-8">
          {FAQS.map((faq, i) => (
            <AccordionItem key={faq.q} value={`faq-${i}`}>
              <AccordionTrigger className="text-left text-[13.5px] font-medium hover:no-underline">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-[12.5px] leading-relaxed text-muted-foreground">{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden border-t border-border/60">
        <RetroGrid angle={72} cellSize={52} opacity={0.22} />
        <BlurFade className="relative mx-auto w-full max-w-4xl px-4 py-16 text-center sm:px-6 lg:py-24">
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Give your team one source of{' '}
            <AnimatedGradientText colorFrom="var(--primary)" colorTo="#8b5cf6">
              engineering truth
            </AnimatedGradientText>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">
            Explore the seeded demo workspace in under a minute, or talk to us about connecting your real estate.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            <Button asChild size="lg" className="h-10 gap-1.5 px-5 text-sm">
              <Link href="/signup">Create your account <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-10 px-5 text-sm">
              <Link href="/contact?topic=demo">Book a demo</Link>
            </Button>
          </div>
        </BlurFade>
      </section>
    </>
  )
}

function ProductPreview() {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute -inset-3 rounded-2xl bg-[color-mix(in_oklch,var(--primary)_10%,transparent)] blur-2xl" aria-hidden />
      <div className="relative overflow-hidden rounded-xl border border-border/80 bg-[#0c0f13] shadow-2xl">
        <BorderBeam size={260} duration={14} colorFrom="#5eead4" colorTo="#f59e0b" />
        <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
          <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
          <span className="h-2 w-2 rounded-full bg-[#28c840]" />
          <span className="ml-2 font-mono text-[9px] text-white/40">nexus / overview</span>
        </div>
        <div className="grid grid-cols-[64px_1fr]">
          <div className="border-r border-white/10 p-2">
            <div className="mb-3 h-5 w-5 rounded bg-[var(--primary)]" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className={`mb-1.5 h-4 rounded ${i === 0 ? 'bg-white/15' : 'bg-white/5'}`} />
            ))}
          </div>
          <div className="p-3">
            <div className="flex items-center justify-between">
              <div className="h-2.5 w-24 rounded bg-white/20" />
              <div className="h-4 w-14 rounded border border-white/10 bg-white/5" />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[
                { label: 'Health', value: '98.2', tone: 'text-emerald-400' },
                { label: 'Deploys 7d', value: '142', tone: 'text-sky-400' },
                { label: 'Open incidents', value: '2', tone: 'text-amber-400' },
              ].map((kpi) => (
                <div key={kpi.label} className="rounded-md border border-white/10 bg-white/[0.03] p-2">
                  <div className="text-[8px] uppercase tracking-wider text-white/40">{kpi.label}</div>
                  <div className={`mt-0.5 text-sm font-semibold ${kpi.tone}`}>{kpi.value}</div>
                </div>
              ))}
            </div>
            <div className="mt-2 rounded-md border border-white/10 bg-white/[0.02] p-2">
              <div className="flex items-center justify-between text-[8px] text-white/40">
                <span>p95 latency</span><span>24h</span>
              </div>
              <div className="mt-2 flex h-14 items-end gap-1">
                {[35, 48, 42, 60, 52, 70, 64, 80, 72, 88, 76, 92, 84, 70, 62, 74, 58, 66, 54, 60].map((h, i) => (
                  <div key={i} className="flex-1 rounded-sm bg-gradient-to-t from-[var(--primary)]/30 to-[var(--primary)]" style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 p-2">
              <Siren className="h-3 w-3 text-amber-400" />
              <div className="text-[8.5px] text-white/70">INC-1042 · checkout latency regression</div>
              <span className="ml-auto rounded bg-amber-500/20 px-1.5 py-0.5 text-[7.5px] text-amber-300">investigating</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ShowcaseRow({
  eyebrow, title, copy, icon: Icon, points, href, visual, reverse,
}: {
  eyebrow: string
  title: string
  copy: string
  icon: React.ElementType
  points: string[]
  href: string
  visual: React.ReactNode
  reverse?: boolean
}) {
  return (
    <div className={`grid items-center gap-8 lg:grid-cols-2 lg:gap-14 ${reverse ? 'lg:[&>*:first-child]:order-2' : ''}`}>
      <div>
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
          <Icon className="h-3.5 w-3.5" /> {eyebrow}
        </div>
        <h2 className="mt-3 text-balance text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">{copy}</p>
        <ul className="mt-5 space-y-2.5">
          {points.map((point) => (
            <li key={point} className="flex items-start gap-2 text-[13px]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" /> {point}
            </li>
          ))}
        </ul>
        <Link href={href} className="mt-5 inline-flex items-center gap-1 text-[13px] font-medium text-[var(--primary)] hover:underline">
          Explore {eyebrow.toLowerCase()} <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div>{visual}</div>
    </div>
  )
}

function PipelineVisual() {
  const stages = [
    { name: 'Build', status: 'passed', time: '58s' },
    { name: 'Test', status: 'passed', time: '1m 12s' },
    { name: 'Deploy', status: 'running', time: '24s' },
    { name: 'Verify', status: 'pending', time: '—' },
  ]
  return (
    <div className="rounded-xl border border-border/70 bg-card/50 p-4">
      <div className="flex items-center justify-between">
        <div className="font-mono text-[11px] text-muted-foreground">DPL-816 · checkout-web</div>
        <Badge variant="outline" className="font-mono text-[10px]">v3.19.0</Badge>
      </div>
      <div className="mt-4 space-y-2">
        {stages.map((stage) => (
          <div key={stage.name} className="flex items-center gap-3 rounded-md border border-border/60 bg-background/40 px-3 py-2">
            {stage.status === 'passed' && <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" />}
            {stage.status === 'running' && <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[var(--primary)] border-t-transparent" />}
            {stage.status === 'pending' && <span className="h-3.5 w-3.5 rounded-full border border-muted-foreground/40" />}
            <span className="text-[12px] font-medium">{stage.name}</span>
            <span className="ml-auto font-mono text-[10.5px] text-muted-foreground">{stage.time}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-md border border-border/60 bg-background/40 px-3 py-2 font-mono text-[10px] leading-relaxed text-muted-foreground">
        <div className="text-[var(--success)]">✓ analytics-client@4.1.0 pinned</div>
        <div>→ canary 10% · error budget healthy</div>
      </div>
    </div>
  )
}

function MetricsVisual() {
  return (
    <div className="rounded-xl border border-border/70 bg-card/50 p-4">
      <div className="flex items-center justify-between">
        <div className="text-[11px] font-medium">checkout-api · p95</div>
        <Badge variant="outline" className="border-[color-mix(in_oklch,var(--warning)_45%,transparent)] text-[10px] text-[var(--warning)]">regression +38%</Badge>
      </div>
      <div className="mt-3 flex h-24 items-end gap-1">
        {[30, 34, 31, 36, 33, 38, 35, 40, 42, 48, 55, 68, 82, 76, 88, 72, 64, 70, 58, 62].map((h, i) => (
          <div
            key={i}
            className={`flex-1 rounded-sm ${i > 10 && i < 14 ? 'bg-[var(--warning)]' : 'bg-[var(--primary)]/60'}`}
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between text-[9.5px] text-muted-foreground">
        <span>deploy at 14:32</span><span>now</span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {[
          { label: 'LCP', value: '1.9s', ok: true },
          { label: 'INP', value: '140ms', ok: true },
          { label: 'CLS', value: '0.21', ok: false },
        ].map((m) => (
          <div key={m.label} className="rounded-md border border-border/60 bg-background/40 px-2 py-1.5">
            <div className="text-[8.5px] uppercase tracking-wider text-muted-foreground">{m.label}</div>
            <div className={`text-[12px] font-semibold ${m.ok ? 'text-[var(--success)]' : 'text-[var(--warning)]'}`}>{m.value}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function AssistantVisual() {
  return (
    <div className="rounded-xl border border-border/70 bg-card/50 p-4">
      <div className="flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[color-mix(in_oklch,var(--primary)_15%,transparent)] text-[var(--primary)]">
          <Bot className="h-3.5 w-3.5" />
        </span>
        <span className="text-[11px] font-medium">Assistant</span>
        <Badge variant="outline" className="ml-auto text-[9px]">grounded</Badge>
      </div>
      <div className="mt-3 space-y-2 text-[11.5px] leading-relaxed">
        <div className="ml-auto w-fit max-w-[85%] rounded-lg rounded-br-sm bg-[var(--primary)] px-3 py-2 text-[var(--primary-foreground)]">
          Why did checkout latency regress after 14:32?
        </div>
        <div className="max-w-[92%] rounded-lg rounded-bl-sm border border-border/60 bg-background/50 px-3 py-2">
          <p>
            The <span className="font-mono text-[10.5px]">v3.18.2</span> deploy added{' '}
            <span className="font-mono text-[10.5px]">analytics-client@4.1.0</span>, increasing the bundle by 183KB.
            LCP rose from 1.6s to 2.4s on <span className="font-mono text-[10.5px]">/checkout</span>.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {['DPL-815', 'metric:p95', 'runbook RB-002'].map((cite) => (
              <span key={cite} className="rounded border border-border/70 bg-muted/40 px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">
                {cite}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-md border border-border/60 bg-background/40 px-2.5 py-1.5 text-[10px] text-muted-foreground">
        <Gauge className="h-3 w-3" /> Suggested: roll back or pin analytics-client@4.0.8
      </div>
    </div>
  )
}
