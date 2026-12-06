'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

/** Cycles through a list of words with a vertical swap (Magic UI WordRotate). */
export function WordRotate({
  words,
  duration = 2600,
  className,
}: {
  words: string[]
  duration?: number
  className?: string
}) {
  const [index, setIndex] = useState(0)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (words.length <= 1) return
    const timer = setInterval(() => setIndex((current) => (current + 1) % words.length), duration)
    return () => clearInterval(timer)
  }, [words.length, duration])

  const word = words[index] ?? ''

  return (
    <span className="inline-grid overflow-hidden align-bottom">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={word}
          className={cn('inline-block', className)}
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: '-0.45em', filter: 'blur(4px)' }}
          animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: '0.45em', filter: 'blur(4px)' }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
        >
          {word}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
