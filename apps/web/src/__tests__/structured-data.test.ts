import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolveAuthor } from '../data/authors'
import idLocale from '../i18n/locales/id.json'

const source = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

describe('structured data invariants', () => {
  it('keeps the root graph factual and unsupported actions absent', () => {
    const jsonLd = source('../components/JsonLd.vue')
    expect(jsonLd).toContain("areaServed: { '@type': 'Country', name: 'Indonesia' }")
    expect(jsonLd).not.toMatch(/SearchAction|HowTo|offers:|Global/)
  })

  // Google shows the domain instead of the site name when it is not confident in the name. It
  // weighs the WebSite node's alternateName and how the home page itself refers to the site.
  it('names the site Ekalliptus Digital, with Ekalliptus as the fallback Google may pick instead', () => {
    const jsonLd = source('../components/JsonLd.vue')
    const start = jsonLd.indexOf("'@type': 'WebSite'")
    const webSite = jsonLd.slice(start, jsonLd.indexOf('publisher:', start))
    expect(webSite).toContain("name: 'Ekalliptus Digital',")
    expect(webSite).toContain("alternateName: 'Ekalliptus',")
    expect(webSite).toContain('url: `${siteUrl}/`,')
  })

  it('refers to the site by its name in the home page FAQ, which also feeds the FAQPage schema', () => {
    const questions = idLocale.faq.items.map((item) => item.question)
    const branded = questions.filter((q) => /ekalliptus/i.test(q))
    expect(branded.length).toBeGreaterThan(0)
    for (const question of branded) {
      expect(question).toContain('Ekalliptus Digital')
      expect(question).not.toMatch(/\bekalliptus\b/)
    }
  })

  it('uses stable organization identity for every stored author value', () => {
    expect(resolveAuthor('Tim Ekalliptus')).toEqual(resolveAuthor(null))
    expect(resolveAuthor('Tim Ekalliptus').id).toBe('https://ekalliptus.com#organization')
  })

  it('uses organization ids and native absolute image resolution for posts', () => {
    const post = source('../pages/[locale]/blog/[slug].vue')
    expect(post).toContain("author: { '@type': 'Organization', '@id': author.id, name: author.name, url: author.url }")
    expect(post).toContain("publisher: { '@type': 'Organization', '@id': author.id, name: author.name, url: author.url }")
    expect(post).toContain('new URL(ogImage, siteUrl).toString()')
    expect(post).not.toContain("'@type': 'Person'")
  })
})
