import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Check, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion'
import { pageMetadata } from '@/lib/seo'
import { FAQS, PRICING_TIERS } from '@/lib/marketing-content'
import { AnimatedGradientText } from '@/components/ui/magicui/animated-gradient-text'
import { AnimatedShinyText } from '@/components/ui/magicui/animated-shiny-text'
import { BlurFade } from '@/components/ui/magicui/blur-fade'
import { BorderBeam } from '@/components/ui/magicui/border-beam'

export const metadata: Metadata = pageMetadata({
  title: 'Pricing',
  description:
    'Simple NEXUS pricing. Start free, scale with a per-user Team plan, or talk to us about SSO, private deployment and compliance for Enterprise.',
  path: '/pricing',
  keywords: ['engineering platform pricing', 'developer platform plans', 'enterprise SSO', 'observability pricing'],
})

export default function PricingPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="nexus-grid-bg pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-16 text-center sm:px-6 lg:py-20">
          <Badge variant="outline" className="gap-1.5 border-[color-mix(in_oklch,var(--primary)_45%,transparent)] px-2.5 py-1 text-[11px]">
            <Sparkles className="h-3 w-3 text-[var(--primary)]" />
            <AnimatedShinyText className="text-[var(--foreground)]">Pricing</AnimatedShinyText>
          </Badge>
          <h1 className="mx-auto mt-4 max-w-2xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            Start free. <AnimatedGradientText colorFrom="var(--primary)" colorTo="#8b5cf6">Scale when your team does.</AnimatedGradientText>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            Every plan includes the full control plane. You pay for retention, scale and the compliance controls
            your organisation needs.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-4 lg:grid-cols-3">
          {PRICING_TIERS.map((tier, index) => (
            <BlurFade key={tier.name} delay={index * 0.07} className="h-full">
              <div
                className={`relative flex h-full flex-col overflow-hidden rounded-2xl border p-6 ${
                  tier.featured
                    ? 'border-[color-mix(in_oklch,var(--primary)_55%,transparent)] bg-card shadow-[0_0_0_1px_color-mix(in_oklch,var(--primary)_20%,transparent)]'
                    : 'border-border/70 bg-card/40'
                }`}
              >
                {tier.featured && (
                  <>
                    <BorderBeam size={240} duration={14} colorFrom="#5eead4" colorTo="#8b5cf6" />
                    <Badge className="absolute left-6 top-4 text-[10px]">Most popular</Badge>
                  </>
                )}
                <h2 className="text-sm font-semibold">{tier.name}</h2>
                <p className="mt-1 text-[12px] text-muted-foreground">{tier.description}</p>
                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="text-3xl font-semibold tracking-tight">{tier.price}</span>
                  <span className="text-[11.5px] text-muted-foreground">{tier.cadence}</span>
                </div>
                <Button asChild className="mt-5 w-full gap-1" variant={tier.featured ? 'default' : 'outline'}>
                  <Link href={tier.href}>
                    {tier.cta} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
                <ul className="mt-6 space-y-2.5">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-[12.5px]">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--success)]" /> {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </BlurFade>
          ))}
        </div>
        <p className="mt-5 text-center text-[11.5px] text-muted-foreground">
          Prices shown in USD. Annual billing available. The demo workspace is free and seeded with sample data.
        </p>
      </section>

      <section className="border-y border-border/60 bg-card/20">
        <BlurFade className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6">
          <div className="text-center">
            <h2 className="text-2xl font-semibold tracking-tight">Compare what matters</h2>
            <p className="mt-2 text-[13px] text-muted-foreground">The same security model on every plan. More scale and governance above it.</p>
          </div>
          <div className="mt-8 overflow-x-auto rounded-xl border border-border/70">
            <table className="w-full min-w-[640px] text-left text-[12.5px]">
              <thead className="bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Capability</th>
                  <th className="px-4 py-3 text-center font-medium">Starter</th>
                  <th className="px-4 py-3 text-center font-medium">Team</th>
                  <th className="px-4 py-3 text-center font-medium">Enterprise</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Services', '5', 'Unlimited', 'Unlimited'],
                  ['Metric retention', '7 days', '90 days', 'Unlimited'],
                  ['AI assistant', 'Limited', 'Included', 'Included'],
                  ['Incident workflows', '—', 'Included', 'Included'],
                  ['Server-enforced RBAC', 'Included', 'Included', 'Included'],
                  ['Audit export', '—', '30 days', 'Unlimited'],
                  ['SSO / SAML + SCIM', '—', '—', 'Included'],
                  ['Uptime SLA', '—', '—', '99.95%'],
                ].map((row) => (
                  <tr key={row[0]} className="border-t border-border/60">
                    <td className="px-4 py-2.5 font-medium">{row[0]}</td>
                    {row.slice(1).map((cell, i) => (
                      <td key={i} className="px-4 py-2.5 text-center text-muted-foreground">{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </BlurFade>
      </section>

      <section className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6">
        <BlurFade>
          <h2 className="text-center text-2xl font-semibold tracking-tight">Pricing questions</h2>
          <Accordion type="single" collapsible className="mt-6">
            {FAQS.slice(0, 4).map((faq, i) => (
              <AccordionItem key={faq.q} value={`pricing-faq-${i}`}>
                <AccordionTrigger className="text-left text-[13.5px] font-medium hover:no-underline">{faq.q}</AccordionTrigger>
                <AccordionContent className="text-[12.5px] leading-relaxed text-muted-foreground">{faq.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </BlurFade>
      </section>
    </>
  )
}
