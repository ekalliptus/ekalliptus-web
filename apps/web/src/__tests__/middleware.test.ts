import { describe, it, expect } from 'vitest'
import { evaluateSiteRoutePolicy, buildSiteSecurityHeaders } from '../../server/utils/site-middleware'
import { isProtectedPath, isLoginPath } from '../lib/admin-paths'

describe('admin middleware path matching', () => {
  it('protects /admin and /admin/* but not /admin/login', () => {
    expect(isProtectedPath('/admin')).toBe(true)
    expect(isProtectedPath('/admin/orders')).toBe(true)
    expect(isProtectedPath('/admin/customers/123')).toBe(true)
    expect(isProtectedPath('/admin/login')).toBe(false)
  })
  it('protects /api/admin/* but not /api/admin/login', () => {
    expect(isProtectedPath('/api/admin/dashboard')).toBe(true)
    expect(isProtectedPath('/api/admin/login')).toBe(false)
  })
  it('does not protect public routes', () => {
    expect(isProtectedPath('/')).toBe(false)
    expect(isProtectedPath('/blog/post-slug')).toBe(false)
    expect(isProtectedPath('/api/order')).toBe(false)
  })
  it('identifies the login page', () => {
    expect(isLoginPath('/admin/login')).toBe(true)
    expect(isLoginPath('/admin')).toBe(false)
  })
})

describe('locale middleware responses', () => {
  it('returns an actual 404 and prevents caching for unsupported routes', () => {
    const policy = evaluateSiteRoutePolicy('/en/blog/example')
    expect(policy.action).toBe('not-found')
    expect(policy.status).toBe(404)

    const headers = buildSiteSecurityHeaders({
      pathname: '/en/blog/example',
      method: 'GET',
      statusCode: 404,
      contentType: 'text/html; charset=utf-8',
    })
    expect(headers['Cache-Control']).toBe('no-store')
    expect(headers['X-Frame-Options']).toBe('DENY')
    expect(headers['Content-Security-Policy']).toContain('https://erp-api.ekalliptus.com')
  })

  it('still edge-caches translated noindex pages (noindex is a meta tag, not cacheability)', () => {
    const policy = evaluateSiteRoutePolicy('/en/about')
    expect(policy.action).toBe('rewrite')
    expect(policy.status).toBe(200)
    expect(policy.indexable).toBe(false)

    const headers = buildSiteSecurityHeaders({
      pathname: '/en/about',
      method: 'GET',
      statusCode: 200,
      contentType: 'text/html; charset=utf-8',
    })
    expect(headers['Cache-Control']).toBe('public, s-maxage=60, stale-while-revalidate=30')
    expect(headers['X-Cache']).toBe('MISS')
  })
})
