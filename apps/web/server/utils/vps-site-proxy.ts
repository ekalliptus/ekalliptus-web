import { getHeader, getRequestURL, readRawBody, setResponseHeader, setResponseStatus, type H3Event } from 'h3'
import { useRuntimeConfig } from '#imports'
import { DEFAULT_ERP_API_BASE_URL } from '../../src/lib/portfolio'
import { readPublicJson } from '../../src/lib/public-api'

export interface VpsProxyResult {
  handled: boolean
  status: number
  body: unknown
}

export function resolveVpsApiBase(event: H3Event): string {
  const cfg = useRuntimeConfig(event)
  const raw = String(cfg.erpApiBaseUrl || DEFAULT_ERP_API_BASE_URL).trim()
  return raw.replace(/\/+$/, '')
}

/** Converts an H3 event into a standard Fetch Request compatible with `readPublicJson`. */
export async function buildProxyWebRequest(event: H3Event): Promise<{ req: Request; rawBody: string | undefined }> {
  const url = getRequestURL(event)
  const rawBody = event.method === 'POST' ? await readRawBody(event, 'utf8') : undefined
  const headers = new Headers()
  for (const key of ['origin', 'content-type', 'cookie', 'cf-connecting-ip', 'x-real-ip']) {
    const val = getHeader(event, key)
    if (val) headers.set(key, val)
  }
  const req = new Request(url.toString(), {
    method: event.method,
    headers,
    body: rawBody,
  })
  return { req, rawBody }
}

/** Validates same-origin JSON body using the shared `readPublicJson` security guard. */
export async function validatePublicPost(
  event: H3Event,
  rateLimit: { bucket: string; limit: number },
): Promise<{ ok: true; body: Record<string, unknown>; req: Request } | { ok: false; early: unknown }> {
  const { req } = await buildProxyWebRequest(event)
  const parsed = await readPublicJson(req, rateLimit)
  if (parsed instanceof Response) {
    setResponseStatus(event, parsed.status)
    setResponseHeader(event, 'Cache-Control', 'no-store')
    setResponseHeader(event, 'X-Content-Type-Options', 'nosniff')
    const json = await parsed.json().catch(() => ({ error: 'Request rejected' }))
    return { ok: false, early: json }
  }
  return { ok: true, body: parsed, req }
}

/** Forwards a POST payload to `erpapi-rust` `/api/public/site/*` relaying IP, cookies, and `Set-Cookie`. */
export async function forwardPostToVps(
  event: H3Event,
  vpsPath: string,
  payload: Record<string, unknown>,
): Promise<VpsProxyResult> {
  const baseUrl = resolveVpsApiBase(event)
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    Origin: getHeader(event, 'origin') || 'https://ekalliptus.com',
  }
  const cookie = getHeader(event, 'cookie')
  if (cookie) headers.Cookie = cookie
  const clientIp = getHeader(event, 'cf-connecting-ip') || getHeader(event, 'x-real-ip')
  if (clientIp) headers['CF-Connecting-IP'] = clientIp

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15_000)

  try {
    const res = await fetch(`${baseUrl}${vpsPath}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    })

    const setCookie = res.headers.get('set-cookie')
    if (setCookie) {
      // Rewrite Cookie Path from `/api/public/site/consult` to `/api/consult` for browser calls to ekalliptus.com.
      const normalizedCookie = setCookie.replace(/Path=\/api\/public\/site\/consult/i, 'Path=/api/consult')
      setResponseHeader(event, 'Set-Cookie', normalizedCookie)
    }

    const body = await res.json().catch(() => null)
    // 503 means VPS does not yet have WEB_SUPABASE_SERVICE_ROLE_KEY configured -> allow local fallback if configured.
    if (res.status === 503) {
      return { handled: false, status: 503, body }
    }

    return { handled: true, status: res.status, body }
  } catch {
    return { handled: false, status: 503, body: null }
  } finally {
    clearTimeout(timer)
  }
}
