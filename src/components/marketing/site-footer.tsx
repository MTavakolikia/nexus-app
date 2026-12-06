import Link from 'next/link'
import { Github, Linkedin, Twitter } from 'lucide-react'
import { BrandMark } from '@/components/auth/auth-ui'
import { AnimatedShinyText } from '@/components/ui/magicui/animated-shiny-text'

const columns = [
  {
    title: 'Product',
    links: [
      { href: '/features', label: 'Features' },
      { href: '/pricing', label: 'Pricing' },
      { href: '/security', label: 'Security' },
      { href: '/changelog', label: 'Changelog' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'About' },
      { href: '/contact', label: 'Contact' },
      { href: '/contact?topic=demo', label: 'Book a demo' },
      { href: '/login', label: 'Sign in' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { href: '/dashboard', label: 'Open dashboard' },
      { href: '/signup', label: 'Create account' },
      { href: '/features#ai', label: 'AI assistant' },
      { href: '/features#observability', label: 'Observability' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { href: '/legal/privacy', label: 'Privacy' },
      { href: '/legal/terms', label: 'Terms' },
      { href: '/security', label: 'Trust center' },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-card/30">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div className="max-w-xs">
            <Link href="/" className="flex items-center gap-2.5">
              <BrandMark />
              <span className="text-sm font-semibold tracking-tight">NEXUS</span>
            </Link>
            <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">
              The AI-native engineering control plane. Build, ship, observe and improve from one surface.
            </p>
            <div className="mt-4 flex items-center gap-1.5">
              <a href="https://github.com" target="_blank" rel="noreferrer" aria-label="GitHub" className="flex h-7 w-7 items-center justify-center rounded-md border border-border/70 text-muted-foreground transition-colors hover:text-foreground">
                <Github className="h-3.5 w-3.5" />
              </a>
              <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" className="flex h-7 w-7 items-center justify-center rounded-md border border-border/70 text-muted-foreground transition-colors hover:text-foreground">
                <Twitter className="h-3.5 w-3.5" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn" className="flex h-7 w-7 items-center justify-center rounded-md border border-border/70 text-muted-foreground transition-colors hover:text-foreground">
                <Linkedin className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/70">{column.title}</h3>
              <ul className="mt-3 space-y-2">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link href={link.href} className="text-[12.5px] text-muted-foreground transition-colors hover:text-foreground">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border/60 pt-6 text-[11.5px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} NEXUS. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />
            <AnimatedShinyText className="text-muted-foreground">All systems operational</AnimatedShinyText>
          </p>
        </div>
      </div>
    </footer>
  )
}
