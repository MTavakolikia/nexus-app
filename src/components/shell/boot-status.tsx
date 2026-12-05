'use client'
// Non-blocking connection status. Content is always server-rendered for SEO;
// this only adds a small banner if the platform API cannot be reached.
import { useBootstrap } from '@/features/use-platform'
import { Button } from '@/components/ui/button'
import { AlertTriangle } from 'lucide-react'

export function BootStatus() {
  const { data, isError, isFetching, refetch } = useBootstrap()
  if (!isError || data) return null
  return (
    <div
      role="alert"
      className="fixed inset-x-3 top-3 z-[60] mx-auto flex max-w-xl items-start gap-3 rounded-lg border border-[color-mix(in_oklch,var(--destructive)_45%,transparent)] bg-[color-mix(in_oklch,var(--destructive)_10%,var(--card))] px-3.5 py-3 shadow-lg backdrop-blur"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--destructive)]" />
      <div className="min-w-0 flex-1 text-xs">
        <div className="font-semibold">Platform API unreachable</div>
        <p className="mt-0.5 text-muted-foreground">
          The page is still browsable. Start the API and seed the database
          (<code className="rounded bg-muted px-1 font-mono">npm run db:seed</code>) to load live data.
        </p>
      </div>
      <Button size="sm" variant="outline" className="h-7 shrink-0 text-[11px]" onClick={() => refetch()} disabled={isFetching}>
        {isFetching ? 'Retrying…' : 'Retry'}
      </Button>
    </div>
  )
}
