import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, CheckCircle2, Fingerprint, KeyRound, Lock, ScrollText, ShieldCheck, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { pageMetadata } from '@/lib/seo'
import { AnimatedGradientText } from '@/components/ui/magicui/animated-gradient-text'
import { AnimatedShinyText } from '@/components/ui/magicui/animated-shiny-text'
import { BlurFade } from '@/components/ui/magicui/blur-fade'
import { MagicCard } from '@/components/ui/magicui/magic-card'

export const metadata: Metadata = pageMetadata({
  title: 'Security',
  description:
    'How NEXUS protects your engineering data: server-enforced RBAC, hashed sessions, scrypt passwords, rate limiting, audit logging and responsible disclosure.',
  path: '/security',
  keywords: ['NEXUS security', 'RBAC', 'audit log', 'session security', 'responsible disclosure', 'compliance'],
})

const PILLARS = [
  {
    icon: Lock,
    title: 'Authorization on the server',
    copy: 'Every API route validates a server-side session and checks a permission before touching data. The UI only mirrors those decisions for affordance.',
  },
  {
    icon: KeyRound,
    title: 'Credential hygiene',
    copy: 'Passwords are hashed with scrypt and a per-user salt. Login and reset endpoints are rate limited, and reset tokens are single-use and expiring.',
  },
  {
    icon: Fingerprint,
    title: 'Session integrity',
    copy: 'Sessions are opaque random tokens; only their SHA-256 hash is stored. Cookies are HTTP-only and SameSite=Lax, and each session can be revoked.',
  },
  {
    icon: ScrollText,
    title: 'Auditability',
    copy: 'Authentication, deployment, flag and incident events are recorded with actor, target and timestamp so changes can be reconstructed.',
  },
  {
    icon: Users,
    title: 'Least privilege',
    copy: 'Eight roles from read-only User to Super Admin map to granular permissions, so teams grant the minimum needed to do the job.',
  },
  {
    icon: ShieldCheck,
    title: 'Defence in depth',
    copy: 'Cross-site form posts are rejected, expired sessions cleaned up, and verify/reset links are single-use with short lifetimes.',
  },
]

const CONTROLS = [
  ['Password storage', 'scrypt (N=16384, r=8, p=1) with 16-byte random salt'],
  ['Session tokens', '32-byte random, hashed at rest, 30-day expiry'],
  ['Cookie flags', 'HttpOnly · SameSite=Lax · Secure in production'],
  ['Authentication rate limits', 'Per-IP and per-account fixed windows'],
  ['Password reset', 'Single-use token, 1-hour expiry, all sessions revoked'],
  ['Email verification', 'Single-use token, 24-hour expiry'],
  ['Authorization', 'Server-enforced permission checks on API routes'],
  ['Audit trail', 'Auth, deploy, flag, and incident events'],
]

export default function SecurityPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="nexus-grid-bg pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <Badge variant="outline" className="gap-1.5 border-[color-mix(in_oklch,var(--primary)_45%,transparent)] px-2.5 py-1 text-[11px]">
            <ShieldCheck className="h-3 w-3 text-[var(--primary)]" />
            <AnimatedShinyText className="text-[var(--foreground)]">Trust center</AnimatedShinyText>
          </Badge>
          <h1 className="mt-4 max-w-3xl text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Security is a property of the{' '}
            <AnimatedGradientText colorFrom="var(--primary)" colorTo="#38bdf8">architecture</AnimatedGradientText>
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
            NEXUS is built for teams who must prove how access and data are handled. The controls below are
            implemented in the application itself, not asserted in a brochure.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {['Server-enforced RBAC', 'Scrypt passwords', 'Hashed sessions', 'Single-use tokens', 'Audit log'].map((tag) => (
              <span key={tag} className="flex items-center gap-1.5 rounded-full border border-border/70 bg-card/40 px-2.5 py-1 text-[11px] text-muted-foreground">
                <CheckCircle2 className="h-3 w-3 text-[var(--success)]" /> {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((pillar, index) => (
            <BlurFade key={pillar.title} delay={Math.min(index * 0.05, 0.3)} className="h-full">
              <MagicCard className="h-full" gradientSize={180}>
                <div className="p-5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border/70 bg-muted/40 text-[var(--primary)]">
                    <pillar.icon className="h-4 w-4" />
                  </span>
                  <h2 className="mt-3 text-[13.5px] font-semibold">{pillar.title}</h2>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">{pillar.copy}</p>
                </div>
              </MagicCard>
            </BlurFade>
          ))}
        </div>
      </section>

      <section className="border-y border-border/60 bg-card/20">
        <div className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-semibold tracking-tight">Implemented controls</h2>
          <p className="mt-2 text-[13px] text-muted-foreground">A precise view of the mechanisms in this codebase.</p>
          <div className="mt-6 overflow-hidden rounded-xl border border-border/70">
            <table className="w-full text-left text-[12.5px]">
              <tbody>
                {CONTROLS.map(([label, detail], i) => (
                  <tr key={label} className={i % 2 === 1 ? 'bg-muted/20' : ''}>
                    <th scope="row" className="w-52 px-4 py-3 text-left font-medium">{label}</th>
                    <td className="px-4 py-3 text-muted-foreground">{detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-14 sm:px-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border/70 bg-card/40 p-6">
          <h2 className="text-lg font-semibold">Compliance posture</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
            This is a reference implementation, so it does not hold certifications. The architecture is designed
            to make SOC 2 and ISO 27001 readiness tractable: explicit identities, least-privilege authorization and
            an append-only audit trail. Enterprise deployments can export audit data for external review.
          </p>
        </div>
        <div className="rounded-xl border border-border/70 bg-card/40 p-6">
          <h2 className="text-lg font-semibold">Responsible disclosure</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
            Found a vulnerability? Email{' '}
            <a href="mailto:security@nexus.dev" className="text-[var(--primary)] hover:underline">security@nexus.dev</a>{' '}
            with reproduction steps. We acknowledge reports within 24 hours and will coordinate disclosure with you.
            Please do not test against other customers&apos; data.
          </p>
          <Button asChild variant="outline" size="sm" className="mt-4 gap-1">
            <Link href="/contact?topic=security">Contact security <ArrowRight className="h-3.5 w-3.5" /></Link>
          </Button>
        </div>
      </section>
    </>
  )
}
