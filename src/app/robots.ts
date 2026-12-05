import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/seo'

export default function robots(): MetadataRoute.Robots {
  const base = SITE.url.replace(/\/$/, '')
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/dashboard', '/login', '/signup', '/forgot-password', '/reset-password', '/verify-email'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  }
}
