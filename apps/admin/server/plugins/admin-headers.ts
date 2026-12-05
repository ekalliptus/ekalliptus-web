import { getRequestURL, getResponseHeader, setResponseHeader, type H3Event } from 'h3'
import { ADMIN_CSP } from '../../src/lib/security-headers'

const SECURITY_HEADERS: Record<string, string> = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'cross-origin-opener-policy': 'same-origin',
  'content-security-policy': ADMIN_CSP,
}

export default function adminHeadersPlugin(nitroApp: {
  hooks: { hook: (name: string, cb: (...args: any[]) => void) => void }
}) {
  nitroApp.hooks.hook(
    'render:response',
    (
      response: { headers?: Record<string, string | string[] | number> },
      ctx?: { event?: H3Event },
    ) => {
      if (!response.headers) return
      for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
        response.headers[k] = v
      }
      const existing = String(
        response.headers['cache-control'] ?? response.headers['Cache-Control'] ?? '',
      )
      if (!existing.includes('immutable')) {
        delete response.headers['Cache-Control']
        response.headers['cache-control'] = 'no-store'
      }
      const pathname = ctx?.event ? getRequestURL(ctx.event).pathname : ''
      if (pathname.startsWith('/admin') || pathname.startsWith('/api/')) {
        delete response.headers['Cache-Control']
        response.headers['cache-control'] = 'no-store'
      }
    },
  )

  nitroApp.hooks.hook('beforeResponse', (event: H3Event) => {
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
      setResponseHeader(event, k, v)
    }
    const existing = String(getResponseHeader(event, 'cache-control') ?? '')
    if (!existing.includes('immutable')) {
      setResponseHeader(event, 'Cache-Control', 'no-store')
    }
  })
}
