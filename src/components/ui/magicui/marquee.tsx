'use client'

import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Magic UI style marquee. Renders the content twice and translates the track by
 * 50%, so the loop is seamless. CSS-driven (no layout thrash) and paused on
 * hover by default.
 */
export function Marquee({
  children,
  className,
  reverse = false,
  pauseOnHover = true,
  vertical = false,
  duration = 36,
}: {
  children: ReactNode
  className?: string
  reverse?: boolean
  pauseOnHover?: boolean
  vertical?: boolean
  duration?: number
}) {
  const style = { '--marquee-duration': `${duration}s` } as CSSProperties
  return (
    <div className={cn('group relative overflow-hidden', vertical && 'h-full', className)} style={style}>
      <div
        className={cn('marquee-track', vertical && 'marquee-track-vertical')}
        data-reverse={reverse ? 'true' : 'false'}
        data-pause={pauseOnHover ? 'true' : 'false'}
      >
        <div className={cn('flex shrink-0 items-center gap-8', vertical ? 'flex-col' : 'flex-row')}>
          {children}
        </div>
        <div className={cn('flex shrink-0 items-center gap-8', vertical ? 'flex-col' : 'flex-row')} aria-hidden>
          {children}
        </div>
      </div>
    </div>
  )
}
