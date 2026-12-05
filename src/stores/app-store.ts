'use client'
// App-wide UI + navigation state (ADR-003). Server data NEVER lives here.
// Navigation is URL-first: `navigate()` is wired to the Next.js router by
// <RouteBridge />, so every view has a real, shareable, crawlable route.
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ViewKey, ViewParams } from '@/lib/routes'

export type { ViewKey, ViewParams }

type RouteNavigator = (view: ViewKey, params: ViewParams) => void
let routeNavigator: RouteNavigator | null = null

/** Called by <RouteBridge /> once the router is available. */
export function registerRouteNavigator(fn: RouteNavigator | null) {
  routeNavigator = fn
}

interface AppState {
  view: ViewKey
  params: ViewParams
  sidebarCollapsed: boolean
  mobileNavOpen: boolean
  paletteOpen: boolean
  density: 'comfortable' | 'compact'
  envFilter: string
  reducedMotion: boolean
  deployDialogOpen: boolean
  incidentDialogOpen: boolean
  navigate: (view: ViewKey, params?: ViewParams) => void
  setPaletteOpen: (open: boolean) => void
  toggleSidebar: () => void
  setMobileNavOpen: (open: boolean) => void
  setDensity: (d: 'comfortable' | 'compact') => void
  setEnvFilter: (e: string) => void
  setReducedMotion: (v: boolean) => void
  setDeployDialogOpen: (open: boolean) => void
  setIncidentDialogOpen: (open: boolean) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      view: 'overview',
      params: {},
      sidebarCollapsed: false,
      mobileNavOpen: false,
      paletteOpen: false,
      density: 'comfortable',
      envFilter: 'production',
      reducedMotion: false,
      navigate: (view, params = {}) => {
        set({ view, params, mobileNavOpen: false, paletteOpen: false })
        if (routeNavigator) {
          routeNavigator(view, params)
        } else if (typeof window !== 'undefined') {
          // Fallback for the very first tick before <RouteBridge /> mounts.
          window.location.assign(routeHref(view, params))
        }
      },
      setPaletteOpen: (paletteOpen) => set({ paletteOpen }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
      setDensity: (density) => set({ density }),
      setEnvFilter: (envFilter) => set({ envFilter }),
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      deployDialogOpen: false,
      incidentDialogOpen: false,
      setDeployDialogOpen: (deployDialogOpen) => set({ deployDialogOpen }),
      setIncidentDialogOpen: (incidentDialogOpen) => set({ incidentDialogOpen }),
    }),
    {
      name: 'nexus-ui',
      partialize: (s) => ({
        // Route state is derived from the URL — never persist it.
        sidebarCollapsed: s.sidebarCollapsed,
        density: s.density,
        envFilter: s.envFilter,
        reducedMotion: s.reducedMotion,
      }),
    },
  ),
)

// Kept in sync with `viewToHref` without creating a client/route import cycle.
function routeHref(view: ViewKey, p: ViewParams): string {
  switch (view) {
    case 'overview': return '/'
    case 'service': return p.slug ? `/services/${encodeURIComponent(p.slug)}` : '/services'
    case 'deployment': return p.ref ? `/deployments/${encodeURIComponent(p.ref)}` : '/deployments'
    case 'incident': return p.ref ? `/incidents/${encodeURIComponent(p.ref)}` : '/incidents'
    case 'recruiter': return '/about/recruiter'
    case 'case-study': return '/about/case-study'
    case 'technical': return '/about/technical'
    case 'adr': return '/about/adr'
    case 'design-system': return '/design-system'
    default: return `/${view}`
  }
}
