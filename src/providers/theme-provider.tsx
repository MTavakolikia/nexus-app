'use client'

import { ThemeProvider as NextThemes } from 'next-themes'

/** Shared theme context for both the marketing site and the product. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemes attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
      {children}
    </NextThemes>
  )
}
