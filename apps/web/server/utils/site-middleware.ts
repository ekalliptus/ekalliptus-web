import { PAGE_CACHE_CONTROL, isCacheableRequest, sMaxageTtl } from '../../src/lib/cache-policy'
import { routePolicy, type RoutePolicy } from '../../src/lib/locale-routing'

export const HTML_CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline' blob: https://www.googletagmanager.com https://www.google-analytics.com https://static.cloudflareinsights.com https://pagead2.googlesyndication.com https://tpc.googlesyndication.com; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: https: blob:; connect-src 'self' https://erp-api.ekalliptus.com https://*.supabase.co wss://*.supabase.co https://www.google-analytics.com https://analytics.google.com https://stats.g.doubleclick.net https://www.googletagmanager.com https://www.google.com; worker-src 'self' blob:; frame-src 'self' https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://*.googlesyndication.com; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests"

export const MINIMAL_CSP = "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"

/** Resolves route policy for Nuxt public pages, redirects, APIs, and 404s. */
export function evaluateSiteRoutePolicy(pathname: string): RoutePolicy {
  if (
    pathname.startsWith('/_nuxt/') ||
    pathname === '/__nuxt_error' ||
    pathname.startsWith('/__nuxt')
  ) {
    return { action: 'bypass', status: 200, indexable: false }
  }
  return routePolicy(pathname)
}

/** Builds security and cache headers matching Astro's production Worker policy. */
export function buildSiteSecurityHeaders(opts: {
  pathname: string
  method?: string
  statusCode?: number
  contentType?: string | null
  existingCacheControl?: string | null
}): Record<string, string> {
  const isHtml = (opts.contentType ?? '').toLowerCase().includes('text/html')
  const headers: Record<string, string> = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    'Content-Security-Policy': isHtml ? HTML_CSP : MINIMAL_CSP,
  }

  if (isHtml) {
    headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains; preload'
    headers['Cross-Origin-Opener-Policy'] = 'same-origin'
  }

  if (opts.pathname.startsWith('/api/') || opts.statusCode === 404) {
    headers['Cache-Control'] = 'no-store'
  } else if (
    isHtml &&
    !opts.existingCacheControl &&
    isCacheableRequest(opts.method ?? 'GET', opts.pathname)
  ) {
    headers['Cache-Control'] = PAGE_CACHE_CONTROL
  }

  const effectiveCc = headers['Cache-Control'] ?? opts.existingCacheControl ?? null
  if (sMaxageTtl(effectiveCc) > 0) {
    headers['X-Cache'] = 'MISS'
  }

  return headers
}
