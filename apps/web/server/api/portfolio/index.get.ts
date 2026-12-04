import { defineEventHandler, getQuery, setResponseHeader, setResponseStatus } from 'h3'
import { useRuntimeConfig } from '#imports'
import { fetchPublicPortfolio } from '../../../src/lib/portfolio'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const query = getQuery(event)
  const category = typeof query.category === 'string' && query.category.trim() ? query.category.trim() : undefined
  const featured = query.featured === 'true'
  const rawLimit = typeof query.limit === 'string' ? Number.parseInt(query.limit, 10) : Number.NaN
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : undefined

  const res = await fetchPublicPortfolio({
    category,
    featured,
    limit,
    baseUrl: config.erpApiBaseUrl as string | undefined,
  })

  if (res.status === 'error') {
    setResponseStatus(event, 502)
    setResponseHeader(event, 'Cache-Control', 'no-store')
    return { error: res.message, items: [] }
  }

  setResponseHeader(event, 'Cache-Control', 'public, max-age=120, stale-while-revalidate=600')
  return { items: res.items }
})
