'use client'

import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Text filled with a slowly drifting gradient (Magic UI AnimatedGradientText). */
export function AnimatedGradientText({
  children,
  className,
  speed = 1,
  colorFrom = 'var(--primary)',
  colorTo = '#a78bfa',
}: {
  children: ReactNode
  className?: string
  /** Multiplier for the animation speed. */
  speed?: number
  colorFrom?: string
  colorTo?: string
}) {
  const style = {
    '--color-from': colorFrom,
    '--color-to': colorTo,
    '--gradient-duration': `${Math.max(2, 9 / Math.max(speed, 0.1))}s`,
  } as CSSProperties

  return (
    <span className={cn('nexus-gradient-text inline-block', className)} style={style}>
      {children}
    </span>
  )
}
