import { defineEventHandler, getRouterParam, setResponseHeader, setResponseStatus } from 'h3'
import { useRuntimeConfig } from '#imports'
import { fetchPublicPortfolioBySlug } from '../../../src/lib/portfolio'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const slug = String(getRouterParam(event, 'slug') ?? '').trim()

  const res = await fetchPublicPortfolioBySlug(slug, {
    baseUrl: config.erpApiBaseUrl as string | undefined,
  })

  if (res.status === 'not_found') {
    setResponseStatus(event, 404)
    setResponseHeader(event, 'Cache-Control', 'no-store')
    return { error: 'Not Found' }
  }

  if (res.status === 'error') {
    setResponseStatus(event, 502)
    setResponseHeader(event, 'Cache-Control', 'no-store')
    return { error: res.message }
  }

  setResponseHeader(event, 'Cache-Control', 'public, max-age=120, stale-while-revalidate=600')
  return { item: res.item }
})
