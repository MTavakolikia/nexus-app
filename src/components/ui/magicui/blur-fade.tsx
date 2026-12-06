'use client'

import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

/** Fades and un-blurs content as it enters the viewport (Magic UI BlurFade). */
export function BlurFade({
  children,
  className,
  delay = 0,
  duration = 0.45,
  yOffset = 8,
  blur = '7px',
  once = true,
  margin = '-8% 0px -8% 0px',
}: {
  children: ReactNode
  className?: string
  delay?: number
  duration?: number
  yOffset?: number
  blur?: string
  once?: boolean
  margin?: string
}) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: yOffset, filter: `blur(${blur})` }}
      whileInView={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once, margin }}
      transition={{ delay, duration, ease: [0.21, 0.47, 0.32, 0.98] }}
    >
      {children}
    </motion.div>
  )
}
