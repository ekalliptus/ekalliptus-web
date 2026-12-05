import { describe, expect, it } from 'vitest'
import { ADMIN_CSP, applyAdminSecurityHeaders } from '../lib/security-headers'

describe('admin security headers', () => {
  it('enforces no-store, framing, and strict CSP on standard responses', () => {
    const raw = new Response('ok', { status: 200 })
    const secured = applyAdminSecurityHeaders(raw)
    expect(secured.headers.get('Cache-Control')).toBe('no-store')
    expect(secured.headers.get('X-Frame-Options')).toBe('DENY')
    expect(secured.headers.get('X-Content-Type-Options')).toBe('nosniff')
    expect(secured.headers.get('Content-Security-Policy')).toBe(ADMIN_CSP)
    expect(secured.headers.get('Strict-Transport-Security')).toContain('max-age=31536000')
  })

  it('preserves immutable cache-control on hashed static assets', () => {
    const raw = new Response('asset', {
      status: 200,
      headers: { 'Cache-Control': 'public, max-age=31536000, immutable' },
    })
    const secured = applyAdminSecurityHeaders(raw)
    expect(secured.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable')
    expect(secured.headers.get('X-Frame-Options')).toBe('DENY')
  })
})
