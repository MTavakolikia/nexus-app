// Route vocabulary shared by the app shell, the command palette and the store.
// The application is URL-first: every "view" has a real, crawlable route.

export type ViewKey =
  | 'overview' | 'services' | 'service' | 'deployments' | 'deployment'
  | 'observability' | 'performance' | 'incidents' | 'incident'
  | 'flags' | 'architecture' | 'assistant' | 'design-system'
  | 'security' | 'productivity' | 'recruiter' | 'case-study' | 'technical' | 'adr'

export interface ViewParams {
  slug?: string      // service slug
  ref?: string       // deployment ref or incident ref
  tab?: string
  docId?: string
}

const enc = (v: string) => encodeURIComponent(v)

/** Canonical URL for a view. Every navigation in the product resolves here. */
export function viewToHref(view: ViewKey, params: ViewParams = {}): string {
  switch (view) {
    case 'overview': return '/'
    case 'services': return '/services'
    case 'service': return params.slug ? `/services/${enc(params.slug)}${tabQuery(params.tab)}` : '/services'
    case 'deployments': return '/deployments'
    case 'deployment': return params.ref ? `/deployments/${enc(params.ref)}` : '/deployments'
    case 'observability': return '/observability'
    case 'performance': return '/performance'
    case 'incidents': return '/incidents'
    case 'incident': return params.ref ? `/incidents/${enc(params.ref)}` : '/incidents'
    case 'flags': return '/flags'
    case 'architecture': return '/architecture'
    case 'assistant': return `/assistant${tabQuery(params.tab)}`
    case 'design-system': return '/design-system'
    case 'security': return '/security'
    case 'productivity': return '/productivity'
    case 'recruiter': return '/about/recruiter'
    case 'case-study': return '/about/case-study'
    case 'technical': return '/about/technical'
    case 'adr': return params.docId ? `/about/adr?doc=${enc(params.docId)}` : '/about/adr'
    default: return '/'
  }
}

function tabQuery(tab?: string): string {
  return tab ? `?tab=${enc(tab)}` : ''
}

/**
 * Resolve the current browser location to a view + params.
 * Detail routes win over their parent list route.
 */
export function routeToView(pathname: string, search: string): { view: ViewKey; params: ViewParams } | null {
  const path = normalize(pathname)
  const q = new URLSearchParams(search)
  const tab = q.get('tab') ?? undefined

  if (path === '/') return { view: 'overview', params: {} }

  const service = path.match(/^\/services\/([^/]+)$/)
  if (service) return { view: 'service', params: { slug: safeDecode(service[1]), tab } }
  if (path === '/services') return { view: 'services', params: {} }

  const deployment = path.match(/^\/deployments\/([^/]+)$/)
  if (deployment) return { view: 'deployment', params: { ref: safeDecode(deployment[1]) } }
  if (path === '/deployments') return { view: 'deployments', params: {} }

  const incident = path.match(/^\/incidents\/([^/]+)$/)
  if (incident) return { view: 'incident', params: { ref: safeDecode(incident[1]) } }
  if (path === '/incidents') return { view: 'incidents', params: {} }

  if (path === '/observability') return { view: 'observability', params: {} }
  if (path === '/performance') return { view: 'performance', params: {} }
  if (path === '/flags') return { view: 'flags', params: {} }
  if (path === '/architecture') return { view: 'architecture', params: {} }
  if (path === '/assistant') return { view: 'assistant', params: { tab } }
  if (path === '/design-system') return { view: 'design-system', params: {} }
  if (path === '/security') return { view: 'security', params: {} }
  if (path === '/productivity') return { view: 'productivity', params: {} }
  if (path === '/about/recruiter') return { view: 'recruiter', params: {} }
  if (path === '/about/case-study') return { view: 'case-study', params: {} }
  if (path === '/about/technical') return { view: 'technical', params: {} }
  if (path === '/about/adr') return { view: 'adr', params: { docId: q.get('doc') ?? undefined } }

  return null
}

/** Human label for the topbar breadcrumb. */
export function labelForPath(pathname: string): string {
  const path = normalize(pathname)
  if (path === '/') return 'Overview'
  const segments: Record<string, string> = {
    '/services': 'Service Catalog',
    '/deployments': 'Deployment Center',
    '/observability': 'Observability',
    '/performance': 'Performance',
    '/incidents': 'Incidents',
    '/flags': 'Feature Flags',
    '/architecture': 'Architecture',
    '/assistant': 'AI Assistant',
    '/design-system': 'Design System',
    '/security': 'Security',
    '/productivity': 'Productivity',
    '/about/recruiter': 'Recruiter Mode',
    '/about/case-study': 'Case Study',
    '/about/technical': 'Technical Q&A',
    '/about/adr': 'ADRs',
  }
  if (segments[path]) return segments[path]

  const service = path.match(/^\/services\/([^/]+)$/)
  if (service) return `Service · ${safeDecode(service[1])}`
  const deployment = path.match(/^\/deployments\/([^/]+)$/)
  if (deployment) return `Deployment · ${safeDecode(deployment[1])}`
  const incident = path.match(/^\/incidents\/([^/]+)$/)
  if (incident) return `Incident · ${safeDecode(incident[1])}`
  return 'NEXUS'
}

/** Section label used by breadcrumbs. */
export function sectionForPath(pathname: string): string {
  const path = normalize(pathname)
  if (path.startsWith('/about')) return 'About this project'
  if (['/services', '/deployments', '/flags', '/architecture'].some((p) => path.startsWith(p))) return 'Platform'
  if (['/observability', '/performance', '/incidents', '/productivity', '/security'].some((p) => path.startsWith(p))) return 'Insights'
  if (['/assistant', '/design-system'].some((p) => path.startsWith(p))) return 'Engineering'
  return 'Workspace'
}

/** True when the nav item should be highlighted for the current path. */
export function isPathActive(href: string, pathname: string): boolean {
  const path = normalize(pathname)
  if (href === '/') return path === '/'
  return path === href || path.startsWith(`${href}/`)
}

function normalize(pathname: string): string {
  if (!pathname) return '/'
  const clean = pathname.split('?')[0].split('#')[0]
  return clean.length > 1 && clean.endsWith('/') ? clean.slice(0, -1) : clean
}

function safeDecode(value: string): string {
  try { return decodeURIComponent(value) } catch { return value }
}
