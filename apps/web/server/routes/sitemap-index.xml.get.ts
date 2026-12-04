import { defineEventHandler, setResponseHeader } from 'h3'

export default defineEventHandler((event) => {
  const site = 'https://ekalliptus.com'
  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=86400, s-maxage=86400')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap><loc>${site}/sitemap-pages.xml</loc></sitemap>\n  <sitemap><loc>${site}/portfolio/sitemap.xml</loc></sitemap>\n  <sitemap><loc>${site}/blog/sitemap.xml</loc></sitemap>\n</sitemapindex>`
})
