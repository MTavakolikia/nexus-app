import type { Metadata } from 'next'

export const SITE = {
  name: 'NEXUS',
  tagline: 'AI-Native Engineering Control Plane',
  description:
    'NEXUS unifies service catalog, deployments, observability, performance, incidents, feature flags and an AI engineering assistant into one control plane for modern engineering teams.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3100',
} as const

interface PageMetadataInput {
  title: string
  description: string
  path: string
  keywords?: string[]
  noIndex?: boolean
}

/** Consistent, route-specific metadata with canonical + social cards. */
export function pageMetadata({ title, description, path, keywords, noIndex }: PageMetadataInput): Metadata {
  const url = path === '/' ? SITE.url : `${SITE.url.replace(/\/$/, '')}${path}`
  return {
    title,
    description,
    keywords,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} · ${SITE.name}`,
      description,
      url,
      siteName: SITE.name,
      type: 'website',
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} · ${SITE.name}`,
      description,
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  }
}
