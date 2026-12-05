import Link from 'next/link'
import { ArrowRight, Compass, LayoutDashboard, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-background px-6 text-center">
      <div className="nexus-grid-bg pointer-events-none absolute inset-0 opacity-70" aria-hidden />
      <div className="relative max-w-lg">
        <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-border/70 bg-card text-[var(--primary)]">
          <Compass className="h-5 w-5" />
        </div>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">404 · Not found</p>
        <h1 className="mt-2 text-balance text-2xl font-semibold tracking-tight md:text-3xl">
          This route does not exist in the control plane
        </h1>
        <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground">
          The link may be old or mistyped. Every NEXUS view has a real URL — start from the overview or jump into the service catalog.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Button asChild className="gap-1.5">
            <Link href="/dashboard"><LayoutDashboard className="h-4 w-4" /> Open dashboard</Link>
          </Button>
          <Button asChild variant="outline" className="gap-1.5">
            <Link href="/features"><Search className="h-4 w-4" /> Explore features</Link>
          </Button>
          <Button asChild variant="ghost" className="gap-1.5">
            <Link href="/">Back home <ArrowRight className="h-3.5 w-3.5" /></Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
