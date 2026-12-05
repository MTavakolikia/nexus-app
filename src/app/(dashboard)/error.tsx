'use client'
import { useEffect } from 'react'
import Link from 'next/link'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[color-mix(in_oklch,var(--destructive)_40%,transparent)] bg-[color-mix(in_oklch,var(--destructive)_10%,transparent)] text-[var(--destructive)]">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h1 className="text-lg font-semibold tracking-tight">Something went wrong on this route</h1>
      <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
        The page failed to render. Retry, or return to the overview while we recover.
      </p>
      <div className="mt-1 flex items-center gap-2">
        <Button size="sm" className="gap-1.5" onClick={reset}>
          <RefreshCw className="h-3.5 w-3.5" /> Try again
        </Button>
        <Button asChild size="sm" variant="outline">
          <Link href="/dashboard">Back to overview</Link>
        </Button>
      </div>
      {error.digest && <p className="font-mono text-[10px] text-muted-foreground/70">ref: {error.digest}</p>}
    </div>
  )
}
