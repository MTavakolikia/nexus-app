'use client'

import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

/**
 * Primary action button with a continuous light sweep (Magic UI ShimmerButton).
 * The shimmer is decorative, so it is hidden for reduced-motion users.
 */
export const ShimmerButton = forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(function ShimmerButton({ className, children, type = 'button', ...props }, ref) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        'group relative inline-flex h-10 items-center justify-center overflow-hidden rounded-md bg-[var(--primary)] px-5 text-sm font-medium text-[var(--primary-foreground)] shadow-[0_1px_0_0_rgba(255,255,255,0.15)_inset] transition-[transform,box-shadow] duration-200 hover:shadow-[0_0_24px_-6px_color-mix(in_oklch,var(--primary)_70%,transparent)] active:scale-[0.985] disabled:pointer-events-none disabled:opacity-60',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.35),transparent)] motion-safe:animate-[nexus-shimmer-slide_2.6s_ease-in-out_infinite] motion-reduce:hidden"
      />
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
    </button>
  )
})
