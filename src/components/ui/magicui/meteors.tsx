'use client'

import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils'

/** Deterministic meteor shower used behind hero sections (Magic UI Meteors). */
export function Meteors({ number = 18, className }: { number?: number; className?: string }) {
  const meteors = Array.from({ length: number }, (_, index) => ({
    left: `${(index * 37 + 11) % 100}%`,
    delay: `${((index * 0.73) % 6).toFixed(2)}s`,
    duration: `${4 + (index % 5)}s`,
  }))

  return (
    <div className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)} aria-hidden>
      {meteors.map((meteor, index) => (
        <span
          key={index}
          className="nexus-meteor"
          style={
            {
              left: meteor.left,
              animationDelay: meteor.delay,
              animationDuration: meteor.duration,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
