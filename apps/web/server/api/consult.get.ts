import { defineEventHandler, setResponseHeader } from 'h3'
import { resolveVpsApiBase } from '../utils/vps-site-proxy'

export default defineEventHandler(async (event) => {
  const baseUrl = resolveVpsApiBase(event)
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 3500)

  try {
    const res = await fetch(`${baseUrl}/api/public/site/consult`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
    if (res.ok) {
      const data = await res.json()
      setResponseHeader(event, 'Cache-Control', 'public, max-age=15')
      return data
    }
  } catch {
    // Fallback below when upstream times out
  } finally {
    clearTimeout(timer)
  }

  setResponseHeader(event, 'Cache-Control', 'no-store')
  return {
    enabled: false,
    ready: false,
    assistant_name: 'eBot',
    greeting_message: '',
  }
})
