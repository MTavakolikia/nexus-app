import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/seo'

type SitemapEntry = MetadataRoute.Sitemap[number]

const publicRoutes: { path: string; priority: number; changeFrequency: SitemapEntry['changeFrequency'] }[] = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  { path: '/features', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/pricing', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/security', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/about', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.7, changeFrequency: 'yearly' },
  { path: '/changelog', priority: 0.6, changeFrequency: 'weekly' },
  { path: '/legal/privacy', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/legal/terms', priority: 0.3, changeFrequency: 'yearly' },
]

function absolute(path: string): string {
  return path === '/' ? SITE.url : `${SITE.url.replace(/\/$/, '')}${path}`
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  return publicRoutes.map((route) => ({
    url: absolute(route.path),
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))
}
