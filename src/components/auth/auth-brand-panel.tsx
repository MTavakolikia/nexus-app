import Link from 'next/link'
import { Activity, Bot, GitBranch, ShieldCheck } from 'lucide-react'
import { BrandMark } from '@/components/auth/auth-ui'
import { AnimatedGradientText } from '@/components/ui/magicui/animated-gradient-text'
import { AnimatedShinyText } from '@/components/ui/magicui/animated-shiny-text'
import { BlurFade } from '@/components/ui/magicui/blur-fade'
import { Meteors } from '@/components/ui/magicui/meteors'
import { WordRotate } from '@/components/ui/magicui/word-rotate'

const highlights = [
  { icon: GitBranch, text: 'Every deployment, trace and rollback in one timeline' },
  { icon: Activity, text: 'SLOs and regressions caught before customers notice' },
  { icon: Bot, text: 'An AI assistant that cites the services it investigated' },
  { icon: ShieldCheck, text: 'Server-enforced RBAC and a full audit trail' },
]

export function AuthBrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden border-r border-border/70 bg-[#0b0d10] lg:flex lg:flex-col lg:justify-between lg:p-10">
      <div className="nexus-grid-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <Meteors number={16} className="opacity-30" />
      <div
        className="pointer-events-none absolute -left-24 top-1/3 h-72 w-72 rounded-full opacity-30 blur-3xl"
        style={{ background: 'radial-gradient(circle, color-mix(in oklch, var(--primary) 55%, transparent), transparent 70%)' }}
        aria-hidden
      />

      <Link href="/" className="relative flex items-center gap-2.5">
        <BrandMark />
        <span className="text-sm font-semibold tracking-tight text-white">NEXUS</span>
      </Link>

      <div className="relative max-w-md">
        <BlurFade delay={0.05}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
            Engineering control plane
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold leading-tight tracking-tight text-white">
            Know what changed, what broke and{' '}
            <AnimatedGradientText colorFrom="#5eead4" colorTo="#a78bfa">
              what to do next.
            </AnimatedGradientText>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/60">
            NEXUS unifies delivery, runtime and incident context so engineering teams can move with confidence.
          </p>
          <p className="mt-3 text-[12px] text-white/45">
            Live context for{' '}
            <WordRotate
              words={['deployments', 'incidents', 'traces', 'AI investigations', 'feature flags']}
              className="font-medium text-white/75"
            />
          </p>
        </BlurFade>

        <ul className="mt-8 space-y-3">
          {highlights.map(({ icon: Icon, text }, index) => (
            <BlurFade key={text} delay={0.12 + index * 0.06}>
              <li className="flex items-start gap-3 text-[13px] text-white/70">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/5 text-[var(--primary)]">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                {text}
              </li>
            </BlurFade>
          ))}
        </ul>
      </div>

      <BlurFade delay={0.4}>
        <blockquote className="relative max-w-md rounded-lg border border-white/10 bg-white/[0.03] p-4 text-[12.5px] leading-relaxed text-white/60">
          <p>
            &ldquo;We cut mean time to recovery from 48 minutes to 11 because the assistant already knew which deploy
            introduced the regression.&rdquo;
          </p>
          <footer className="mt-2 text-[11px] font-medium text-white/80">
            <AnimatedShinyText className="text-white/80">Sarah Chen</AnimatedShinyText> · Platform Engineering
          </footer>
        </blockquote>
      </BlurFade>
    </aside>
  )
}
