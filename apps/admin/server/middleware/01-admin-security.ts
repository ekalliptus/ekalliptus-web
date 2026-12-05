import { captureRuntimeEnv } from '@ekalliptus/core'
import { defineEventHandler, getRequestURL, setResponseHeader } from 'h3'
import { useRuntimeConfig } from '#imports'
import { ADMIN_CSP } from '../../src/lib/security-headers'

export default defineEventHandler((event) => {
  const cfEnv = (event.context.cloudflare as { env?: Record<string, unknown> } | undefined)?.env
  const runtimeCfg = useRuntimeConfig(event)
  captureRuntimeEnv({
    SUPABASE_URL: runtimeCfg.supabaseUrl,
    SUPABASE_ANON_KEY: runtimeCfg.supabaseAnonKey,
    SUPABASE_SERVICE_ROLE_KEY: runtimeCfg.supabaseServiceRoleKey,
    ...(cfEnv ?? {}),
  })

  const pathname = getRequestURL(event).pathname
  const isImmutableAsset = pathname.startsWith('/_nuxt/') || pathname.startsWith('/fonts/')

  setResponseHeader(event, 'X-Content-Type-Options', 'nosniff')
  setResponseHeader(event, 'X-Frame-Options', 'DENY')
  setResponseHeader(event, 'Referrer-Policy', 'strict-origin-when-cross-origin')
  setResponseHeader(
    event,
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  )
  setResponseHeader(event, 'Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  setResponseHeader(event, 'Cross-Origin-Opener-Policy', 'same-origin')
  setResponseHeader(event, 'Content-Security-Policy', ADMIN_CSP)
  if (!isImmutableAsset) {
    setResponseHeader(event, 'Cache-Control', 'no-store')
  }
})
