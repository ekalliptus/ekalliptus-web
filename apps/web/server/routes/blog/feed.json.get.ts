import { defineEventHandler, setResponseHeader, setResponseStatus } from 'h3'
import { absoluteUrl, blogPath } from '../../../src/lib/blog'
import { fetchErpPublishedPostSummaries } from '../../../src/lib/blog-api'

export default defineEventHandler(async (event) => {
  const siteUrl = 'https://ekalliptus.com'
  const result = await fetchErpPublishedPostSummaries('id')
  if (result.status === 'error') {
    setResponseStatus(event, 503)
    setResponseHeader(event, 'Cache-Control', 'no-store')
    return 'Feed temporarily unavailable'
  }
  const posts = result.status === 'ok' ? result.data : []

  const items = posts
    .sort((a, b) => new Date(b.publish_date).valueOf() - new Date(a.publish_date).valueOf())
    .slice(0, 20)
    .map((post) => ({
      id: absoluteUrl(blogPath(post.slug), siteUrl),
      url: absoluteUrl(blogPath(post.slug), siteUrl),
      title: post.title,
      content_text: post.description,
      summary: post.description,
      image: post.image ? absoluteUrl(post.image, siteUrl) : undefined,
      date_published: new Date(post.publish_date).toISOString(),
      date_modified: post.update_date
        ? new Date(post.update_date).toISOString()
        : new Date(post.publish_date).toISOString(),
      authors: [{ name: 'Ekalliptus Digital', url: `${siteUrl}/id/about` }],
      tags: [post.category, ...(post.tags || [])],
      language: post.locale,
    }))

  setResponseHeader(event, 'Content-Type', 'application/feed+json; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=600, s-maxage=300, stale-while-revalidate=600')

  return {
    version: 'https://jsonfeed.org/version/1.1',
    title: 'Ekalliptus Digital Blog',
    description: 'Artikel & insight tentang web development, mobile app, WordPress, dan multimedia editing',
    home_page_url: `${siteUrl}/id/blog`,
    feed_url: `${siteUrl}/blog/feed.json`,
    icon: `${siteUrl}/ekalliptus_rounded.webp`,
    authors: [
      {
        name: 'Ekalliptus Digital',
        url: siteUrl,
        avatar: `${siteUrl}/ekalliptus_rounded.webp`,
      },
    ],
    language: 'id',
    items,
  }
})
