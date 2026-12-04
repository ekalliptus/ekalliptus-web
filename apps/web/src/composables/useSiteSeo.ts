import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { useHead, useRuntimeConfig } from '#imports'
import { canonicalUrl } from '../lib/locale-routing'
import { useSiteLocale } from './useSiteLocale'

export interface SiteSeoOptions {
  title: MaybeRefOrGetter<string>
  description?: MaybeRefOrGetter<string | undefined>
  noindex?: MaybeRefOrGetter<boolean | undefined>
  image?: MaybeRefOrGetter<string | undefined>
  imageAlt?: MaybeRefOrGetter<string | undefined>
  imageWidth?: MaybeRefOrGetter<string | number | undefined>
  imageHeight?: MaybeRefOrGetter<string | number | undefined>
  type?: MaybeRefOrGetter<'website' | 'article' | undefined>
  publishedTime?: MaybeRefOrGetter<string | undefined>
  modifiedTime?: MaybeRefOrGetter<string | undefined>
  author?: MaybeRefOrGetter<string | undefined>
  adsense?: MaybeRefOrGetter<boolean | undefined>
  langOverride?: MaybeRefOrGetter<string | undefined>
  dirOverride?: MaybeRefOrGetter<'ltr' | 'rtl' | undefined>
}

const OG_LOCALE_MAP: Record<string, string> = {
  id: 'id_ID',
  en: 'en_US',
  ja: 'ja_JP',
  ko: 'ko_KR',
  ru: 'ru_RU',
  ar: 'ar_SA',
  tr: 'tr_TR',
}

/** Applies head metadata, canonical URL, Open Graph, Twitter cards, and search verification tags with exact Astro parity. */
export function useSiteSeo(options: SiteSeoOptions) {
  const { locale, dir, publicPathname } = useSiteLocale()
  const config = useRuntimeConfig()
  const siteUrl = (config.public.siteUrl as string) || 'https://ekalliptus.com'

  const activeLang = computed(() => toValue(options.langOverride) || locale.value)
  const activeDir = computed(() => toValue(options.dirOverride) || dir.value)
  const canonical = computed(() => canonicalUrl(publicPathname.value, siteUrl))
  const shouldNoindex = computed(() => Boolean(toValue(options.noindex)) || activeLang.value !== 'id')

  const descriptionText = computed(
    () =>
      toValue(options.description) ||
      'Digital agency spesialis website development, mobile app, dan maintenance server & web.',
  )
  const imageUrl = computed(() => {
    const raw = toValue(options.image) || '/og-image.webp'
    return new URL(raw, siteUrl).toString()
  })
  const imageAltText = computed(
    () => toValue(options.imageAlt) || 'Ekalliptus Digital: Web & Mobile App Agency',
  )
  const imageWidthStr = computed(() => String(toValue(options.imageWidth) ?? 1200))
  const imageHeightStr = computed(() => String(toValue(options.imageHeight) ?? 630))
  const pageType = computed(() => toValue(options.type) || 'website')
  const publishedTimeVal = computed(() => toValue(options.publishedTime))
  const modifiedTimeVal = computed(() => toValue(options.modifiedTime))
  const authorVal = computed(() => toValue(options.author))
  const publishedYmd = computed(() =>
    publishedTimeVal.value ? publishedTimeVal.value.slice(0, 10).replace(/-/g, '/') : undefined,
  )
  const ogLocale = computed(() => OG_LOCALE_MAP[activeLang.value] ?? 'id_ID')
  const imageMimeType = computed(() => {
    const url = imageUrl.value
    if (/\.webp(?:$|[?#])/i.test(url)) return 'image/webp'
    if (/\.png(?:$|[?#])/i.test(url)) return 'image/png'
    if (/\.jpe?g(?:$|[?#])/i.test(url)) return 'image/jpeg'
    return undefined
  })

  useHead({
    htmlAttrs: {
      lang: () => activeLang.value,
      dir: () => activeDir.value,
      class: 'scroll-smooth',
      'data-adsense': () => (toValue(options.adsense) ? 'true' : undefined),
    },
    title: () => toValue(options.title),
    meta: [
      { name: 'description', content: () => descriptionText.value },
      { name: 'author', content: () => authorVal.value || undefined },
      { name: 'format-detection', content: 'telephone=no' },
      {
        name: 'robots',
        content: () =>
          shouldNoindex.value
            ? 'noindex, follow'
            : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      },
      { name: 'theme-color', content: '#132237', media: '(prefers-color-scheme: dark)' },
      { name: 'theme-color', content: '#f5f8fa', media: '(prefers-color-scheme: light)' },
      { name: 'mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
      { property: 'og:title', content: () => toValue(options.title) },
      { property: 'og:description', content: () => descriptionText.value },
      { property: 'og:type', content: () => pageType.value },
      { property: 'og:url', content: () => canonical.value },
      { property: 'og:site_name', content: 'Ekalliptus Digital' },
      { property: 'og:image', content: () => imageUrl.value },
      { property: 'og:image:width', content: () => imageWidthStr.value },
      { property: 'og:image:height', content: () => imageHeightStr.value },
      { property: 'og:image:type', content: () => imageMimeType.value },
      { property: 'og:image:alt', content: () => imageAltText.value },
      { property: 'og:locale', content: () => ogLocale.value },
      {
        property: 'article:published_time',
        content: () => (pageType.value === 'article' ? publishedTimeVal.value : undefined),
      },
      {
        property: 'article:modified_time',
        content: () => (pageType.value === 'article' ? modifiedTimeVal.value : undefined),
      },
      {
        property: 'article:author',
        content: () => (pageType.value === 'article' ? authorVal.value : undefined),
      },
      {
        name: 'citation_title',
        content: () => (pageType.value === 'article' && publishedYmd.value ? toValue(options.title) : undefined),
      },
      {
        name: 'citation_author',
        content: () => (pageType.value === 'article' && publishedYmd.value ? authorVal.value : undefined),
      },
      {
        name: 'citation_publication_date',
        content: () => (pageType.value === 'article' ? publishedYmd.value : undefined),
      },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:site', content: '@ekalliptus' },
      { name: 'twitter:creator', content: '@ekalliptus' },
      { name: 'twitter:title', content: () => toValue(options.title) },
      { name: 'twitter:description', content: () => descriptionText.value },
      { name: 'twitter:image', content: () => imageUrl.value },
      { name: 'twitter:image:alt', content: () => imageAltText.value },
      {
        name: 'google-site-verification',
        content: () => (config.public.googleSiteVerification as string) || undefined,
      },
      {
        name: 'msvalidate.01',
        content: () => (config.public.bingSiteVerification as string) || undefined,
      },
    ],
    link: [
      { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
      { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
      { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png' },
      { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
      { rel: 'manifest', href: '/site.webmanifest' },
      { rel: 'canonical', href: () => canonical.value },
      { rel: 'alternate', type: 'application/rss+xml', title: 'Ekalliptus Digital Blog', href: '/blog/rss.xml' },
      { rel: 'alternate', type: 'application/feed+json', title: 'Ekalliptus Digital Blog', href: '/blog/feed.json' },
      { rel: 'sitemap', type: 'application/xml', href: '/sitemap-index.xml' },
      { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/inter-latin-400-normal.woff2', crossorigin: 'anonymous' },
      { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/inter-latin-700-normal.woff2', crossorigin: 'anonymous' },
    ],
  })
}
