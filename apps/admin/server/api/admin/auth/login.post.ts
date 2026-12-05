import { ADMIN_COOKIE_NAME, readSupabaseEnv } from '@ekalliptus/core'
import { createClient } from '@supabase/supabase-js'
import { defineEventHandler, getHeader, getRequestURL, readBody, setResponseHeader, setResponseStatus } from 'h3'
import { ensureAdminRuntimeEnv } from '../../../utils/admin-auth'

export default defineEventHandler(async (event) => {
  ensureAdminRuntimeEnv(event)

  try {
    const body = (await readBody<Record<string, unknown>>(event).catch(() => null)) ?? {}
    const email = typeof body.email === 'string' ? body.email.trim() : ''
    const password = typeof body.password === 'string' ? body.password : ''
    const nextRaw = typeof body.next === 'string' ? body.next : '/admin'

    if (!email || !password) {
      setResponseStatus(event, 400)
      return { error: 'Email dan password wajib diisi.' }
    }

    const { url: supabaseUrl, anonKey: supabaseAnonKey, serviceRoleKey: supabaseServiceKey } =
      readSupabaseEnv()

    if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
      console.error('[admin/login] Supabase env vars missing:', {
        hasUrl: Boolean(supabaseUrl),
        hasAnon: Boolean(supabaseAnonKey),
        hasServiceRole: Boolean(supabaseServiceKey),
      })
      setResponseStatus(event, 500)
      return { error: 'Server belum dikonfigurasi. Cek SUPABASE_SERVICE_ROLE_KEY.' }
    }

    const authClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const adminClient = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })

    const { data, error } = await authClient.auth.signInWithPassword({ email, password })
    if (error || !data.session) {
      console.error('[admin/login] signInWithPassword failed:', error?.message)
      setResponseStatus(event, 401)
      return { error: 'Email atau password salah.' }
    }

    const { data: profile } = await adminClient
      .from('profiles')
      .select('role')
      .eq('user_id', data.user.id)
      .single()

    if (!profile) {
      console.error('[admin/login] No profile row for user_id:', data.user.id)
      setResponseStatus(event, 403)
      return { error: 'User berhasil login tapi belum punya profile dengan role owner/admin.' }
    }

    const safeNext = nextRaw.startsWith('/admin') && nextRaw !== '/admin/login' ? nextRaw : '/admin'
    const maxAge = data.session.expires_in ?? 3600
    const reqUrl = getRequestURL(event)
    const isHttps =
      reqUrl.protocol === 'https:' || getHeader(event, 'x-forwarded-proto') === 'https'
    const secureFlag = isHttps ? '; Secure' : ''

    setResponseHeader(
      event,
      'Set-Cookie',
      `${ADMIN_COOKIE_NAME}=${data.session.access_token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secureFlag}`,
    )

    return { ok: true, redirectTo: safeNext }
  } catch (err) {
    console.error('[admin/login] Unhandled exception:', err)
    setResponseStatus(event, 500)
    return { error: 'Terjadi kesalahan internal server.' }
  }
})
