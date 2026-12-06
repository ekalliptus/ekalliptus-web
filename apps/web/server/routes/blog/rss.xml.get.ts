import { defineEventHandler, setResponseHeader, setResponseStatus } from 'h3'
import { generateBlogRss } from '../../../src/lib/blog'
import { fetchErpPublishedPosts } from '../../../src/lib/blog-api'

export default defineEventHandler(async (event) => {
  const result = await fetchErpPublishedPosts('id')
  if (result.status === 'error') {
    setResponseStatus(event, 503)
    setResponseHeader(event, 'Cache-Control', 'no-store')
    return 'Feed temporarily unavailable'
  }
  const posts = result.status === 'ok' ? result.data : []
  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=600, s-maxage=300, stale-while-revalidate=600')
  return generateBlogRss(posts)
})
