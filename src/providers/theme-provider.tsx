'use client'

import { ThemeProvider as NextThemes } from 'next-themes'

/** Shared theme context for both the marketing site and the product. */
export function ThemeProvider({
  children,
  nonce,
}: {
  children: React.ReactNode
  nonce?: string
}) {
  return (
    <NextThemes
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
      nonce={nonce}
    >
      {children}
    </NextThemes>
  )
}
