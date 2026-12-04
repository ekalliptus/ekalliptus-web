import type { Database } from '../types/database'
import { sanitizeArticleHtml } from './article-html'

export type BlogRow = Database['public']['Tables']['blog_posts']['Row']
export type BlogPost = Omit<BlogRow, 'author' | 'body_html' | 'category' | 'description' | 'publish_date'> & {
  author: string
  body_html: string
  category: string
  description: string
  publish_date: string
}
// Metadata-only queries omit body_html; the mapper tolerates its absence.
export type BlogRowInput = Omit<BlogRow, 'body_html'> & { body_html?: string | null }
export type QueryResult<T> = { status: 'ok'; data: T } | { status: 'not_found' } | { status: 'error'; error: string }

type QueryError = { code?: string; message: string } | null

export function mapBlogPost(row: BlogRowInput): BlogPost {
  return {
    ...row,
    author: row.author ?? '',
    body_html: row.body_html ?? '',
    category: row.category ?? '',
    description: row.description ?? '',
    publish_date: row.publish_date ?? '',
    tags: row.tags ?? [],
  }
}

export function queryResult(row: BlogRow | null, error: QueryError): QueryResult<BlogPost> {
  if (error?.code === 'PGRST116') return { status: 'not_found' }
  if (error) return { status: 'error', error: error.message }
  if (!row) return { status: 'not_found' }
  return { status: 'ok', data: mapBlogPost(row) }
}

export const excludeNoindex = (posts: BlogPost[]) => posts.filter(post => !post.seo_noindex)
export const blogPath = (slug: string) => `/id/blog/${encodeURIComponent(slug)}`
export const tagPath = (tag: string) => `/id/blog/tag/${encodeURIComponent(tag)}`
export const absoluteUrl = (path: string, base = 'https://ekalliptus.com') => new URL(path, base).toString()
export const serviceUnavailable = (message: string) => new Response(message, {
  status: 503,
  headers: { 'Cache-Control': 'no-store', 'Retry-After': '300' },
})

export function dedupeFeatured<T extends BlogPost>(posts: T[]) {
  const featured = posts.find(post => post.featured) ?? null
  return { featured, posts: featured ? posts.filter(post => post.slug !== featured.slug) : posts }
}

export function relatedPosts(current: BlogPost, posts: BlogPost[]) {
  return posts
    .filter(post => post.slug !== current.slug && !post.seo_noindex)
    .map(post => ({ post, score: post.tags.filter(tag => current.tags.includes(tag)).length + Number(post.category === current.category) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ post }) => post)
}

export function escapeXml(value: unknown) {
  return String(value ?? '').replace(/[<>&"']/g, char => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[char]!)
}

export const cdata = (value: unknown) => `<![CDATA[${String(value ?? '').replaceAll(']]>', ']]]]><![CDATA[>')}]]>`

export function generateBlogSitemap(posts: BlogPost[], siteUrl = 'https://ekalliptus.com') {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${excludeNoindex(posts).map(post => `\n  <url><loc>${escapeXml(absoluteUrl(blogPath(post.slug), siteUrl))}</loc><lastmod>${escapeXml(new Date(post.update_date || post.publish_date).toISOString())}</lastmod><changefreq>weekly</changefreq><priority>${post.featured ? 0.8 : 0.7}</priority></url>`).join('')}\n</urlset>`
}

export function generateBlogRss(posts: BlogPost[], siteUrl = 'https://ekalliptus.com', now = new Date()) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel>
<title>Ekalliptus Digital Blog</title><description>Artikel &amp; insight tentang web development, mobile app, WordPress, dan multimedia editing</description><link>${siteUrl}/id/blog</link>
<atom:link href="${siteUrl}/blog/rss.xml" rel="self" type="application/rss+xml"/><language>id</language><lastBuildDate>${now.toUTCString()}</lastBuildDate>
${posts.slice(0, 20).map(post => {
    const url = absoluteUrl(blogPath(post.slug), siteUrl)
    const image = post.image ? `<img src="${escapeXml(absoluteUrl(post.image, siteUrl))}" alt="${escapeXml(post.image_alt || post.title)}" />` : ''
    const content = `${sanitizeArticleHtml(post.body_html || '') || `<p>${escapeXml(post.description)}</p>`}${image}<p>Baca selengkapnya di: <a href="${escapeXml(url)}">${escapeXml(post.title)}</a></p>`
    return `<item><title>${escapeXml(post.title)}</title><link>${escapeXml(url)}</link><guid isPermaLink="true">${escapeXml(url)}</guid><description>${escapeXml(post.description)}</description><content:encoded>${cdata(content)}</content:encoded><category>${escapeXml(post.category)}</category>${post.tags.map(tag => `<category>${escapeXml(tag)}</category>`).join('')}<pubDate>${new Date(post.publish_date).toUTCString()}</pubDate><author>alul@ekalliptus.com (Ekalliptus Digital)</author></item>`
  }).join('')}
</channel></rss>`
}
