import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { CalendarClock, Mail, MessageSquare, ShieldCheck, Users } from 'lucide-react'
import { ContactForm } from '@/components/marketing/contact-form'
import { pageMetadata } from '@/lib/seo'
import { AnimatedGradientText } from '@/components/ui/magicui/animated-gradient-text'
import { BlurFade } from '@/components/ui/magicui/blur-fade'
import { MagicCard } from '@/components/ui/magicui/magic-card'

export const metadata: Metadata = pageMetadata({
  title: 'Contact',
  description:
    'Talk to the NEXUS team about a demo, pricing, security or technical support. We reply within one business day.',
  path: '/contact',
  keywords: ['contact NEXUS', 'book a demo', 'engineering platform support', 'security contact'],
})

const CHANNELS = [
  { icon: Mail, title: 'Sales', detail: 'sales@nexus.dev', note: 'Demos, pricing and procurement' },
  { icon: MessageSquare, title: 'Support', detail: 'support@nexus.dev', note: 'Existing customers' },
  { icon: ShieldCheck, title: 'Security', detail: 'security@nexus.dev', note: 'Vulnerability disclosure' },
]

export default function ContactPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="nexus-grid-bg pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-18">
          <h1 className="max-w-2xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            Let&apos;s talk about your{' '}
            <AnimatedGradientText colorFrom="var(--primary)" colorTo="#8b5cf6">engineering estate</AnimatedGradientText>
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            Whether you want a guided demo, a security review or help connecting your services, we respond within
            one business day.
          </p>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:py-18">
        <BlurFade>
          <div className="rounded-2xl border border-border/70 bg-card/40 p-6">
            <Suspense fallback={<div className="h-80 animate-pulse rounded-lg bg-muted/30" />}>
              <ContactForm />
            </Suspense>
          </div>
        </BlurFade>

        <div className="space-y-3">
          <BlurFade delay={0.08}>
            <div className="rounded-xl border border-border/70 bg-card/40 p-5">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <CalendarClock className="h-3.5 w-3.5" /> Response times
              </div>
              <ul className="mt-3 space-y-2 text-[12.5px] text-muted-foreground">
                <li className="flex items-center justify-between"><span>Sales &amp; pricing</span><span className="font-medium text-foreground">within 1 business day</span></li>
                <li className="flex items-center justify-between"><span>Technical support</span><span className="font-medium text-foreground">within 4 hours</span></li>
                <li className="flex items-center justify-between"><span>Security reports</span><span className="font-medium text-foreground">within 24 hours</span></li>
              </ul>
            </div>
          </BlurFade>

          {CHANNELS.map((channel, index) => (
            <BlurFade key={channel.title} delay={0.12 + index * 0.05}>
              <MagicCard gradientSize={160}>
                <div className="flex items-start gap-3 p-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border/70 bg-muted/40 text-[var(--primary)]">
                    <channel.icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-semibold">{channel.title}</div>
                    <a href={`mailto:${channel.detail}`} className="text-[12px] text-[var(--primary)] hover:underline">{channel.detail}</a>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{channel.note}</p>
                  </div>
                </div>
              </MagicCard>
            </BlurFade>
          ))}

          <BlurFade delay={0.3}>
            <div className="rounded-xl border border-border/70 bg-card/40 p-5">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <Users className="h-3.5 w-3.5" /> Already evaluating?
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
                Skip the form and explore the seeded workspace immediately. No credit card required.
              </p>
              <Link href="/signup" className="mt-2 inline-block text-[12.5px] font-medium text-[var(--primary)] hover:underline">
                Create a free account →
              </Link>
            </div>
          </BlurFade>
        </div>
      </section>
    </>
  )
}
