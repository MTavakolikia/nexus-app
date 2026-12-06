'use client'

import type { ReactNode } from 'react'
import { motion, useMotionTemplate, useMotionValue } from 'framer-motion'
import { cn } from '@/lib/utils'

/**
 * Card with a radial glow that follows the pointer (Magic UI MagicCard).
 * Pointer events are only used for the glow; content stays fully interactive.
 */
export function MagicCard({
  children,
  className,
  gradientSize = 220,
  gradientColor = 'color-mix(in oklch, var(--primary) 32%, transparent)',
}: {
  children: ReactNode
  className?: string
  gradientSize?: number
  gradientColor?: string
}) {
  const mouseX = useMotionValue(-gradientSize)
  const mouseY = useMotionValue(-gradientSize)
  const background = useMotionTemplate`radial-gradient(${gradientSize}px circle at ${mouseX}px ${mouseY}px, ${gradientColor}, transparent 100%)`

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-xl border border-border/70 bg-card/40 transition-colors hover:border-[color-mix(in_oklch,var(--primary)_40%,transparent)]',
        className,
      )}
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        mouseX.set(event.clientX - rect.left)
        mouseY.set(event.clientY - rect.top)
      }}
      onMouseLeave={() => {
        mouseX.set(-gradientSize)
        mouseY.set(-gradientSize)
      }}
    >
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background }}
      />
      <div className="relative">{children}</div>
    </div>
  )
}
