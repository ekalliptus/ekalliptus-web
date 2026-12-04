import {
  createError,
  defineEventHandler,
  getHeader,
  getRequestURL,
  sendRedirect,
  setResponseHeader,
  setResponseStatus,
} from 'h3'
import { useRuntimeConfig } from '#imports'
import { captureRuntimeEnv } from '../../src/lib/runtime-env'
import { buildSiteSecurityHeaders, evaluateSiteRoutePolicy } from '../utils/site-middleware'

type RateLimitBinding = { limit(input: { key: string }): Promise<{ success: boolean }> }

export default defineEventHandler(async (event) => {
  const cfEnv = (event.context.cloudflare as { env?: Record<string, unknown> } | undefined)?.env
  const runtimeCfg = useRuntimeConfig(event)
  captureRuntimeEnv({
    ERP_API_BASE_URL: runtimeCfg.erpApiBaseUrl,
    SUPABASE_URL: runtimeCfg.supabaseUrl,
    SUPABASE_ANON_KEY: runtimeCfg.supabaseAnonKey,
    SUPABASE_SERVICE_ROLE_KEY: runtimeCfg.supabaseServiceRoleKey,
    ...(cfEnv ?? {}),
  })

  const url = getRequestURL(event)
  const pathname = url.pathname

  // Distributed rate limit binding on POST /api/* (60 req/min/IP per edge PoP).
  if (event.method === 'POST' && pathname.startsWith('/api/')) {
    const limiter = cfEnv?.RATE_LIMITER as RateLimitBinding | undefined
    if (limiter && typeof limiter.limit === 'function') {
      try {
        const ip = getHeader(event, 'cf-connecting-ip') || 'unknown'
        const { success } = await limiter.limit({ key: ip })
        if (!success) {
          setResponseStatus(event, 429)
          setResponseHeader(event, 'Cache-Control', 'no-store')
          return { error: 'Too many requests' }
        }
      } catch {
        // Fallback to isolate rate limiter in public-api.ts
      }
    }
  }

  const policy = evaluateSiteRoutePolicy(pathname)

  if (policy.action === 'redirect' && policy.location) {
    return sendRedirect(event, `${policy.location}${url.search}`, 302)
  }

  // Attach security + cache headers before Nitro flushes the response.
  event.node.res.on('pipe', () => applyHeaders())
  if (typeof event.context === 'object') {
    event.context.sitePolicy = policy
  }

  const applyHeaders = () => {
    if (event.node.res.headersSent) return
    const statusCode = event.node.res.statusCode
    const contentType = String(event.node.res.getHeader('content-type') ?? '')
    const existingCc = event.node.res.getHeader('cache-control')
    const headers = buildSiteSecurityHeaders({
      pathname,
      method: event.method,
      statusCode,
      contentType: contentType || (policy.action === 'rewrite' ? 'text/html; charset=utf-8' : null),
      existingCacheControl: existingCc ? String(existingCc) : null,
    })
    for (const [k, v] of Object.entries(headers)) {
      event.node.res.setHeader(k, v)
    }
  }

  // Also apply baseline headers eagerly for H3 responses on CF Workers.
  const eagerHeaders = buildSiteSecurityHeaders({
    pathname,
    method: event.method,
    statusCode: policy.action === 'not-found' ? 404 : undefined,
    contentType: policy.action === 'rewrite' ? 'text/html; charset=utf-8' : null,
  })
  for (const [k, v] of Object.entries(eagerHeaders)) {
    setResponseHeader(event, k, v)
  }

  if (policy.action === 'not-found') {
    setResponseHeader(event, 'Cache-Control', 'no-store')
    throw createError({ statusCode: 404, statusMessage: 'Page Not Found' })
  }
})
