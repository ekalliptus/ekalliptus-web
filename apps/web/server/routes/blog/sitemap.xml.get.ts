import { defineEventHandler, setResponseHeader, setResponseStatus } from 'h3'
import { generateBlogSitemap } from '../../../src/lib/blog'
import { fetchErpPublishedPostSummaries } from '../../../src/lib/blog-api'

export default defineEventHandler(async (event) => {
  const result = await fetchErpPublishedPostSummaries('id')
  if (result.status === 'error') {
    setResponseStatus(event, 503)
    setResponseHeader(event, 'Cache-Control', 'no-store')
    return 'Sitemap temporarily unavailable'
  }
  const posts = result.status === 'ok' ? result.data : []
  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=86400, s-maxage=86400')
  return generateBlogSitemap(posts)
})
