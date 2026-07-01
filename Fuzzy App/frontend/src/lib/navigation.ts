function normalizeRoute(route: string) {
  return (
    route
      .replace(/^\/+/, '')
      .replace(/\.html$/, '')
      .replace(/\/$/, '') || 'index'
  )
}

function routeToPath(route: string) {
  return route === 'index' ? '/' : `/${route}`
}

export function navigateTo(route: string) {
  const normalized = normalizeRoute(route)
  window.history.pushState({}, '', routeToPath(normalized))
  window.dispatchEvent(new CustomEvent('fuzzy-route-change', { detail: { route: normalized } }))
  window.scrollTo({ top: 0, behavior: 'auto' })
}
