// Route vocabulary shared by the app shell, the command palette and the store.
// The product is URL-first and lives under /dashboard; the public marketing
// site and auth flows own the root of the domain.

export const DASHBOARD_ROOT = '/dashboard'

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
    case 'overview': return DASHBOARD_ROOT
    case 'services': return `${DASHBOARD_ROOT}/services`
    case 'service': return params.slug ? `${DASHBOARD_ROOT}/services/${enc(params.slug)}${tabQuery(params.tab)}` : `${DASHBOARD_ROOT}/services`
    case 'deployments': return `${DASHBOARD_ROOT}/deployments`
    case 'deployment': return params.ref ? `${DASHBOARD_ROOT}/deployments/${enc(params.ref)}` : `${DASHBOARD_ROOT}/deployments`
    case 'observability': return `${DASHBOARD_ROOT}/observability`
    case 'performance': return `${DASHBOARD_ROOT}/performance`
    case 'incidents': return `${DASHBOARD_ROOT}/incidents`
    case 'incident': return params.ref ? `${DASHBOARD_ROOT}/incidents/${enc(params.ref)}` : `${DASHBOARD_ROOT}/incidents`
    case 'flags': return `${DASHBOARD_ROOT}/flags`
    case 'architecture': return `${DASHBOARD_ROOT}/architecture`
    case 'assistant': return `${DASHBOARD_ROOT}/assistant${tabQuery(params.tab)}`
    case 'design-system': return `${DASHBOARD_ROOT}/design-system`
    case 'security': return `${DASHBOARD_ROOT}/security`
    case 'productivity': return `${DASHBOARD_ROOT}/productivity`
    case 'recruiter': return `${DASHBOARD_ROOT}/about/recruiter`
    case 'case-study': return `${DASHBOARD_ROOT}/about/case-study`
    case 'technical': return `${DASHBOARD_ROOT}/about/technical`
    case 'adr': return params.docId ? `${DASHBOARD_ROOT}/about/adr?doc=${enc(params.docId)}` : `${DASHBOARD_ROOT}/about/adr`
    default: return DASHBOARD_ROOT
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

  if (!path.startsWith(DASHBOARD_ROOT)) return null
  const inner = path.slice(DASHBOARD_ROOT.length) || '/'

  if (inner === '/') return { view: 'overview', params: {} }

  const service = inner.match(/^\/services\/([^/]+)$/)
  if (service) return { view: 'service', params: { slug: safeDecode(service[1]), tab } }
  if (inner === '/services') return { view: 'services', params: {} }

  const deployment = inner.match(/^\/deployments\/([^/]+)$/)
  if (deployment) return { view: 'deployment', params: { ref: safeDecode(deployment[1]) } }
  if (inner === '/deployments') return { view: 'deployments', params: {} }

  const incident = inner.match(/^\/incidents\/([^/]+)$/)
  if (incident) return { view: 'incident', params: { ref: safeDecode(incident[1]) } }
  if (inner === '/incidents') return { view: 'incidents', params: {} }

  if (inner === '/observability') return { view: 'observability', params: {} }
  if (inner === '/performance') return { view: 'performance', params: {} }
  if (inner === '/flags') return { view: 'flags', params: {} }
  if (inner === '/architecture') return { view: 'architecture', params: {} }
  if (inner === '/assistant') return { view: 'assistant', params: { tab } }
  if (inner === '/design-system') return { view: 'design-system', params: {} }
  if (inner === '/security') return { view: 'security', params: {} }
  if (inner === '/productivity') return { view: 'productivity', params: {} }
  if (inner === '/about/recruiter') return { view: 'recruiter', params: {} }
  if (inner === '/about/case-study') return { view: 'case-study', params: {} }
  if (inner === '/about/technical') return { view: 'technical', params: {} }
  if (inner === '/about/adr') return { view: 'adr', params: { docId: q.get('doc') ?? undefined } }

  return null
}

/** Human label for the topbar breadcrumb. */
export function labelForPath(pathname: string): string {
  const path = normalize(pathname)
  const inner = path.startsWith(DASHBOARD_ROOT) ? (path.slice(DASHBOARD_ROOT.length) || '/') : path
  if (inner === '/') return 'Overview'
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
    '/settings': 'Account settings',
    '/about/recruiter': 'Recruiter Mode',
    '/about/case-study': 'Case Study',
    '/about/technical': 'Technical Q&A',
    '/about/adr': 'ADRs',
  }
  if (segments[inner]) return segments[inner]

  const service = inner.match(/^\/services\/([^/]+)$/)
  if (service) return `Service · ${safeDecode(service[1])}`
  const deployment = inner.match(/^\/deployments\/([^/]+)$/)
  if (deployment) return `Deployment · ${safeDecode(deployment[1])}`
  const incident = inner.match(/^\/incidents\/([^/]+)$/)
  if (incident) return `Incident · ${safeDecode(incident[1])}`
  return 'NEXUS'
}

/** Section label used by breadcrumbs. */
export function sectionForPath(pathname: string): string {
  const path = normalize(pathname)
  const inner = path.startsWith(DASHBOARD_ROOT) ? (path.slice(DASHBOARD_ROOT.length) || '/') : path
  if (inner.startsWith('/about')) return 'About this project'
  if (['/services', '/deployments', '/flags', '/architecture'].some((p) => inner.startsWith(p))) return 'Platform'
  if (['/observability', '/performance', '/incidents', '/productivity', '/security'].some((p) => inner.startsWith(p))) return 'Insights'
  if (['/assistant', '/design-system'].some((p) => inner.startsWith(p))) return 'Engineering'
  return 'Workspace'
}

/** True when the nav item should be highlighted for the current path. */
export function isPathActive(href: string, pathname: string): boolean {
  const path = normalize(pathname)
  if (href === DASHBOARD_ROOT) return path === DASHBOARD_ROOT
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
