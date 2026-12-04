import { defineEventHandler, setResponseHeader } from 'h3'
import { escapeXml } from '../../src/lib/blog'
import { canonicalUrl, indexablePages } from '../../src/lib/locale-routing'

export default defineEventHandler((event) => {
  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=86400, s-maxage=86400')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${indexablePages.map((path) => `\n  <url><loc>${escapeXml(canonicalUrl(path))}</loc></url>`).join('')}\n</urlset>`
})
