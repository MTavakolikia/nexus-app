'use client'

import type { CSSProperties } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

/**
 * A travelling light along the border of its (relatively positioned) parent
 * (Magic UI BorderBeam). The beam is masked away from the card interior.
 */
export function BorderBeam({
  className,
  size = 220,
  duration = 12,
  delay = 0,
  colorFrom = '#5eead4',
  colorTo = '#38bdf8',
  borderWidth = 1,
}: {
  className?: string
  size?: number
  duration?: number
  delay?: number
  colorFrom?: string
  colorTo?: string
  borderWidth?: number
}) {
  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-0 rounded-[inherit] border-transparent',
        '[mask-clip:padding-box,border-box] [mask-composite:intersect]',
        '[mask-image:linear-gradient(transparent,transparent),linear-gradient(#000,#000)]',
        className,
      )}
      style={{ borderWidth }}
      aria-hidden
    >
      <motion.div
        className="absolute aspect-square bg-gradient-to-l from-[var(--beam-from)] via-[var(--beam-to)] to-transparent"
        style={
          {
            width: size,
            offsetPath: `rect(0 auto auto 0 round ${size}px)`,
            '--beam-from': colorFrom,
            '--beam-to': colorTo,
          } as CSSProperties
        }
        initial={{ offsetDistance: '0%' }}
        animate={{ offsetDistance: '100%' }}
        transition={{ repeat: Infinity, ease: 'linear', duration, delay: -delay }}
      />
    </div>
  )
}
