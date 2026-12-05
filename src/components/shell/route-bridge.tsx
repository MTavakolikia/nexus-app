'use client'
// Bridges the URL to the in-app store. This is what makes the product
// route-first: back/forward buttons, deep links, refresh and crawlers all work.
import { useEffect } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { registerRouteNavigator, useAppStore } from '@/stores/app-store'
import { routeToView, viewToHref } from '@/lib/routes'

export function RouteBridge() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // Register the navigator so `store.navigate()` uses Next.js routing.
  useEffect(() => {
    registerRouteNavigator((view, params) => {
      router.push(viewToHref(view, params), { scroll: true })
    })
    return () => registerRouteNavigator(null)
  }, [router])

  // URL -> store (deep links, browser back/forward, refresh).
  useEffect(() => {
    const route = routeToView(pathname, searchParams.toString())
    if (!route) return
    const current = useAppStore.getState()
    const sameParams =
      current.params.slug === route.params.slug &&
      current.params.ref === route.params.ref &&
      current.params.tab === route.params.tab &&
      current.params.docId === route.params.docId
    if (current.view !== route.view || !sameParams) {
      useAppStore.setState({ view: route.view, params: route.params })
    }
  }, [pathname, searchParams])

  // Scroll the app's main scroller to the top on route change.
  useEffect(() => {
    const main = document.getElementById('nexus-main')
    if (main) main.scrollTo({ top: 0 })
  }, [pathname])

  return null
}
