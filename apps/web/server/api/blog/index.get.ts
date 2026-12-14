import { defineEventHandler, getQuery, setResponseHeader, setResponseStatus } from 'h3'
import { fetchErpPublishedPostSummaries } from '../../../src/lib/blog-api'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const locale = typeof query.locale === 'string' && query.locale.trim() ? query.locale.trim() : 'id'
  const rawLimit = typeof query.limit === 'string' ? Number.parseInt(query.limit, 10) : Number.NaN
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : undefined

  const res = await fetchErpPublishedPostSummaries(locale, limit)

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
