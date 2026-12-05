import {
  captureRuntimeEnv,
  getAdminSession,
  requireRole,
  type AdminSession,
  type UserRole,
} from '@ekalliptus/core'
import { createError, getHeader, type H3Event } from 'h3'
import { useRuntimeConfig } from '#imports'

export function ensureAdminRuntimeEnv(event: H3Event): void {
  const cfEnv = (event.context.cloudflare as { env?: Record<string, unknown> } | undefined)?.env
  const runtimeCfg = useRuntimeConfig(event)
  captureRuntimeEnv({
    SUPABASE_URL: runtimeCfg.supabaseUrl,
    SUPABASE_ANON_KEY: runtimeCfg.supabaseAnonKey,
    SUPABASE_SERVICE_ROLE_KEY: runtimeCfg.supabaseServiceRoleKey,
    ...(cfEnv ?? {}),
  })
}

export async function requireAdminApiSession(
  event: H3Event,
  allowedRoles?: UserRole[],
): Promise<AdminSession> {
  ensureAdminRuntimeEnv(event)
  const rawSession = await getAdminSession(getHeader(event, 'cookie') ?? null)
  if (!rawSession) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }
  if (allowedRoles) {
    const authorized = requireRole(rawSession, allowedRoles)
    if (!authorized) {
      throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
    }
    return authorized
  }
  return rawSession
}
