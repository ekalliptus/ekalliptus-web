import { defineEventHandler, getQuery, getRouterParam, setResponseHeader, setResponseStatus } from 'h3'
import { fetchErpPostBySlug } from '../../../src/lib/blog-api'

export default defineEventHandler(async (event) => {
  const rawSlug = getRouterParam(event, 'slug') ?? ''
  let slug = rawSlug.trim()
  try {
    slug = decodeURIComponent(rawSlug).trim()
  } catch {
    slug = rawSlug.trim()
  }

  if (!slug) {
    setResponseStatus(event, 400)
    setResponseHeader(event, 'Cache-Control', 'no-store')
    return { status: 'not_found' }
  }

  const query = getQuery(event)
  const locale = typeof query.locale === 'string' && query.locale.trim() ? query.locale.trim() : 'id'

  const res = await fetchErpPostBySlug(slug, locale)

  if (res.status === 'not_found') {
    setResponseStatus(event, 404)
    setResponseHeader(event, 'Cache-Control', 'no-store')
    return { status: 'not_found' }
  }

  if (res.status === 'error') {
    setResponseStatus(event, 502)
    setResponseHeader(event, 'Cache-Control', 'no-store')
    return { status: 'error', error: res.error }
  }

  setResponseHeader(event, 'Cache-Control', 'public, max-age=120, stale-while-revalidate=600')
  return { status: 'ok', data: res.data }
})
