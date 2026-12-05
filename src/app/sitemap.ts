import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/seo'
import { db } from '@/lib/db'

type SitemapEntry = MetadataRoute.Sitemap[number]

const routes: { path: string; priority: number; changeFrequency: SitemapEntry['changeFrequency'] }[] = [
  { path: '/', priority: 1, changeFrequency: 'hourly' },
  { path: '/services', priority: 0.9, changeFrequency: 'hourly' },
  { path: '/deployments', priority: 0.9, changeFrequency: 'hourly' },
  { path: '/observability', priority: 0.8, changeFrequency: 'hourly' },
  { path: '/performance', priority: 0.8, changeFrequency: 'hourly' },
  { path: '/incidents', priority: 0.85, changeFrequency: 'hourly' },
  { path: '/flags', priority: 0.7, changeFrequency: 'daily' },
  { path: '/architecture', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/assistant', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/security', priority: 0.7, changeFrequency: 'daily' },
  { path: '/productivity', priority: 0.7, changeFrequency: 'daily' },
  { path: '/design-system', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/about/recruiter', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/about/case-study', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/about/technical', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/about/adr', priority: 0.6, changeFrequency: 'weekly' },
]

async function detailRoutes(): Promise<SitemapEntry[]> {
  try {
    const [services, deployments, incidents] = await Promise.all([
      db.service.findMany({ select: { slug: true, createdAt: true } }),
      db.deployment.findMany({ select: { ref: true, startedAt: true }, orderBy: { startedAt: 'desc' }, take: 100 }),
      db.incident.findMany({ select: { ref: true, startedAt: true }, orderBy: { startedAt: 'desc' } }),
    ])
    return [
      ...services.map((s) => ({
        url: absolute(`/services/${s.slug}`),
        lastModified: s.createdAt,
        changeFrequency: 'daily' as const,
        priority: 0.6,
      })),
      ...deployments.map((d) => ({
        url: absolute(`/deployments/${d.ref}`),
        lastModified: d.startedAt,
        changeFrequency: 'weekly' as const,
        priority: 0.5,
      })),
      ...incidents.map((i) => ({
        url: absolute(`/incidents/${i.ref}`),
        lastModified: i.startedAt,
        changeFrequency: 'weekly' as const,
        priority: 0.55,
      })),
    ]
  } catch {
    // The platform database may not be seeded during a preview build.
    return []
  }
}

function absolute(path: string): string {
  return path === '/' ? SITE.url : `${SITE.url.replace(/\/$/, '')}${path}`
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()
  const staticEntries = routes.map((r) => ({
    url: absolute(r.path),
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }))
  return [...staticEntries, ...(await detailRoutes())]
}
