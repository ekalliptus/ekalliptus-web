import { defineEventHandler, getQuery, getRouterParam, setResponseHeader, setResponseStatus } from 'h3'
import { fetchErpPostsByTag } from '../../../../src/lib/blog-api'

export default defineEventHandler(async (event) => {
  const rawTag = getRouterParam(event, 'tag') ?? ''
  let tag = rawTag.trim()
  try {
    tag = decodeURIComponent(rawTag).trim()
  } catch {
    tag = rawTag.trim()
  }

  if (!tag) {
    setResponseStatus(event, 400)
    setResponseHeader(event, 'Cache-Control', 'no-store')
    return { status: 'not_found' }
  }

  const query = getQuery(event)
  const locale = typeof query.locale === 'string' && query.locale.trim() ? query.locale.trim() : 'id'

  const res = await fetchErpPostsByTag(tag, locale)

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
