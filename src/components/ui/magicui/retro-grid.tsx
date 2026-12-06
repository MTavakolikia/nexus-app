'use client'

import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils'

/** Perspective grid that scrolls toward the horizon (Magic UI RetroGrid). */
export function RetroGrid({
  className,
  angle = 65,
  cellSize = 56,
  opacity = 0.35,
  color = 'var(--border)',
}: {
  className?: string
  angle?: number
  cellSize?: number
  opacity?: number
  color?: string
}) {
  return (
    <div className={cn('pointer-events-none absolute inset-0 overflow-hidden [perspective:220px]', className)} aria-hidden>
      <div
        className="absolute inset-0 [transform:rotateX(var(--grid-angle))]"
        style={
          {
            '--grid-angle': `${angle}deg`,
            '--grid-color': color,
            '--cell-size': `${cellSize}px`,
            opacity,
          } as CSSProperties
        }
      >
        <div className="nexus-retro-grid absolute -left-1/2 top-0 h-[300vh] w-[600vw] [transform-origin:100%_0_0]" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent" />
    </div>
  )
}
