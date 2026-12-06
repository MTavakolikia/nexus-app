import Link from 'next/link'
import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AnimatedShinyText } from '@/components/ui/magicui/animated-shiny-text'
import { BorderBeam } from '@/components/ui/magicui/border-beam'

export interface PageIntroProps {
  /** Small uppercase label, e.g. "Platform". */
  eyebrow: string
  /** Server-rendered page heading (the only <h1> on the route). */
  title: string
  description: string
  /** One or two short, distinctive highlights for this route. */
  highlights?: string[]
  icon?: ReactNode
  breadcrumb?: { label: string; href?: string }[]
  actions?: ReactNode
  className?: string
}

/**
 * Server-rendered route hero. Gives every URL a unique, indexable heading and
 * summary while the interactive feature view hydrates below it.
 */
export function PageIntro({
  eyebrow,
  title,
  description,
  highlights,
  icon,
  breadcrumb,
  actions,
  className,
}: PageIntroProps) {
  const crumbs = breadcrumb ?? [{ label: 'Workspace', href: '/' }, { label: eyebrow }]
  return (
    <section
      className={cn(
        'relative overflow-hidden rounded-xl border border-border/70 bg-card/50',
        className,
      )}
    >
      <div className="nexus-grid-bg pointer-events-none absolute inset-0 opacity-70" aria-hidden />
      <BorderBeam size={200} duration={26} colorFrom="#5eead4" colorTo="#6366f1" className="opacity-70" />
      <div
        className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full opacity-40 blur-3xl"
        style={{ background: 'radial-gradient(circle, color-mix(in oklch, var(--primary) 40%, transparent), transparent 70%)' }}
        aria-hidden
      />
      <div className="relative flex flex-col gap-4 px-5 py-5 md:flex-row md:items-end md:justify-between md:px-7 md:py-6">
        <div className="min-w-0 max-w-2xl">
          <nav aria-label="Breadcrumb" className="mb-2.5 flex flex-wrap items-center gap-1 text-[11px] text-muted-foreground">
            {crumbs.map((crumb, i) => (
              <span key={`${crumb.label}-${i}`} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="h-3 w-3 text-muted-foreground/50" aria-hidden />}
                {crumb.href ? (
                  <Link href={crumb.href} className="transition-colors hover:text-foreground">{crumb.label}</Link>
                ) : (
                  <span className="text-foreground/70">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>

          <div className="mb-1.5 flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
            {icon}
            <AnimatedShinyText className="text-[var(--primary)]">{eyebrow}</AnimatedShinyText>
          </div>

          <h1 className="text-balance text-xl font-semibold tracking-tight md:text-[26px] md:leading-tight">
            {title}
          </h1>
          <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
            {description}
          </p>

          {!!highlights?.length && (
            <ul className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {highlights.map((h) => (
                <li key={h} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <span className="h-1 w-1 rounded-full bg-[var(--primary)]" aria-hidden />
                  {h}
                </li>
              ))}
            </ul>
          )}
        </div>

        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </section>
  )
}

/** Compact breadcrumb + h1 for detail routes (service, deployment, incident). */
export function DetailHeading({
  breadcrumb,
  title,
  subtitle,
}: {
  breadcrumb: { label: string; href?: string }[]
  title: string
  subtitle?: string
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-[11px] text-muted-foreground">
        {breadcrumb.map((crumb, i) => (
          <span key={`${crumb.label}-${i}`} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="h-3 w-3 text-muted-foreground/50" aria-hidden />}
            {crumb.href ? (
              <Link href={crumb.href} className="transition-colors hover:text-foreground">{crumb.label}</Link>
            ) : (
              <span className="text-foreground/70">{crumb.label}</span>
            )}
          </span>
        ))}
      </nav>
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <h1 className="font-mono text-base font-semibold tracking-tight">{title}</h1>
        {subtitle && <span className="text-xs text-muted-foreground">{subtitle}</span>}
      </div>
    </div>
  )
}
