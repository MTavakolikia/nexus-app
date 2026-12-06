'use client'

import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** A soft highlight that sweeps across text (Magic UI AnimatedShinyText). */
export function AnimatedShinyText({
  children,
  className,
  shimmerWidth = 120,
}: {
  children: ReactNode
  className?: string
  shimmerWidth?: number
}) {
  return (
    <span
      className={cn('nexus-shiny-text inline-block', className)}
      style={{ '--shimmer-width': `${shimmerWidth}px` } as CSSProperties}
    >
      {children}
    </span>
  )
}
