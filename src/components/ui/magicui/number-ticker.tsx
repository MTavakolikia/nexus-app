'use client'

import { useEffect, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

/**
 * Counts from `startValue` to `value` when it scrolls into view (Magic UI
 * NumberTicker). The final value is rendered on the server so numbers stay
 * readable without JavaScript and for crawlers.
 */
export function NumberTicker({
  value,
  startValue = 0,
  decimalPlaces = 0,
  duration = 1.3,
  delay = 0,
  prefix = '',
  suffix = '',
  className,
}: {
  value: number
  startValue?: number
  decimalPlaces?: number
  duration?: number
  delay?: number
  prefix?: string
  suffix?: string
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px' })
  const reduceMotion = useReducedMotion()
  const [display, setDisplay] = useState(value)
  const started = useRef(false)

  useEffect(() => {
    if (!inView || started.current) return
    started.current = true
    // The server already rendered the final value; only animate when motion is allowed.
    if (reduceMotion) return
    const controls = animate(startValue, value, {
      duration,
      delay,
      ease: 'easeOut',
      onUpdate: (latest) => setDisplay(latest),
    })
    return () => controls.stop()
  }, [inView, reduceMotion, startValue, value, duration, delay])

  const formatted = Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  }).format(display)

  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  )
}
