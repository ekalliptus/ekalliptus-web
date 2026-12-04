import { defineEventHandler, setResponseHeader } from 'h3'
import { escapeXml } from '../../../src/lib/blog'
import { fetchPublicPortfolio } from '../../../src/lib/portfolio'

export default defineEventHandler(async (event) => {
  const site = 'https://ekalliptus.com'
  const urls = [`${site}/id/portfolio`]
  const res = await fetchPublicPortfolio({ limit: 50 })
  if (res.status === 'ok') {
    for (const item of res.items) {
      urls.push(`${site}/id/portfolio/${encodeURIComponent(item.slug)}`)
    }
  }
  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=3600, s-maxage=3600')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `\n  <url><loc>${escapeXml(u)}</loc></url>`).join('')}\n</urlset>`
})
