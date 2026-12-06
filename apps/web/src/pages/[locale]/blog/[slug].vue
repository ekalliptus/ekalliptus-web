<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { createError, useAsyncData, useHead, useRoute, useRuntimeConfig } from '#imports'
import { Calendar, Clock, List, User } from 'lucide-vue-next'
import AdUnit from '~/components/AdUnit.vue'
import Navigation from '~/components/Navigation.vue'
import SmoothImage from '~/components/SmoothImage.vue'
import SocialShare from '~/components/SocialShare.vue'
import { useSiteLocale } from '~/composables/useSiteLocale'
import { useSiteSeo } from '~/composables/useSiteSeo'
import { resolveAuthor } from '~/data/authors'
import { sanitizeArticleHtml, serializeJsonLd } from '~/lib/article-html'
import { blogPath, relatedPosts, tagPath, type BlogPost } from '~/lib/blog'
import { waLink } from '~/lib/constants'
import { fetchErpPostBySlug, fetchErpPublishedPostSummaries, normalizeBlogImage } from '~/lib/blog-api'

const route = useRoute()
const { locale, publicPathname, t, lp } = useSiteLocale()
if (locale.value !== 'id') {
  throw createError({ statusCode: 404, statusMessage: 'Page Not Found', fatal: true })
}

const config = useRuntimeConfig()
const siteUrl = (config.public.siteUrl as string) || 'https://ekalliptus.com'
const slugParam = computed(() => String(route.params.slug ?? ''))

const { data: postResult } = await useAsyncData(
  `blog-post-${slugParam.value}`,
  () => fetchErpPostBySlug(slugParam.value, 'id', { useSameOriginProxy: !import.meta.server }),
  { watch: [slugParam] },
)

if (!postResult.value || postResult.value.status === 'not_found') {
  throw createError({ statusCode: 404, statusMessage: 'Not Found', fatal: true })
}
if (postResult.value.status === 'error') {
  throw createError({ statusCode: 503, statusMessage: 'Service Temporarily Unavailable' })
}

const { data: relatedResult } = await useAsyncData('blog-related-posts', () =>
  fetchErpPublishedPostSummaries('id', 6, { useSameOriginProxy: !import.meta.server }),
)

const postData = computed<BlogPost>(() => {
  if (postResult.value?.status === 'ok') return postResult.value.data
  throw createError({ statusCode: 404, statusMessage: 'Not Found', fatal: true })
})

const post = computed(() => {
  const row = postData.value
  return {
    id: row.slug,
    slug: row.slug,
    locale: row.locale,
    data: {
      title: row.title,
      description: row.description,
      publishDate: new Date(row.publish_date),
      updateDate: row.update_date ? new Date(row.update_date) : null,
      category: row.category,
      tags: row.tags ?? [],
      author: row.author,
      image: normalizeBlogImage(row.image),
      imageAlt: row.image_alt,
      featured: row.featured ?? false,
      seo: {
        metaTitle: row.seo_meta_title ?? null,
        metaDescription: row.seo_meta_description ?? null,
        noindex: row.seo_noindex ?? null,
      },
    },
    body_html: sanitizeArticleHtml(row.body_html),
  }
})

const canonical = computed(() => new URL(publicPathname.value, siteUrl).toString())

const metaTitle = computed(() => post.value.data.seo?.metaTitle || post.value.data.title)
const metaDescription = computed(
  () => post.value.data.seo?.metaDescription || post.value.data.description,
)
const ogImageRef = computed(() =>
  post.value.data.image && !post.value.data.image.endsWith('.svg')
    ? post.value.data.image
    : '/og-image.webp',
)
const ogImageAlt = computed(() => post.value.data.imageAlt || post.value.data.title)

const authorInfo = computed(() => resolveAuthor(post.value.data.author))

const blogPostSchema = computed(() => {
  const author = authorInfo.value
  const ogImage = ogImageRef.value
  const schemaImage = new URL(ogImage, siteUrl).toString()
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.value.data.title,
    description: post.value.data.description,
    image: schemaImage,
    url: canonical.value,
    datePublished: post.value.data.publishDate.toISOString(),
    dateModified: (post.value.data.updateDate || post.value.data.publishDate).toISOString(),
    author: { '@type': 'Organization', '@id': author.id, name: author.name, url: author.url },
    publisher: { '@type': 'Organization', '@id': author.id, name: author.name, url: author.url },
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonical.value },
    inLanguage: locale.value,
    wordCount: (post.value.body_html || '').replace(/<[^>]*>/g, '').trim().split(/\s+/).length,
    articleSection: post.value.data.category,
  }
})

const breadcrumbSchema = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/id` },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: `${siteUrl}/id/blog` },
    { '@type': 'ListItem', position: 3, name: post.value.data.title, item: canonical.value },
  ],
}))

const processedHtml = computed(() => {
  const headingIdRe = /<(h[2-4])([^>]*)>([\s\S]*?)<\/\1>/gi
  let generatedHeadingCount = 0
  return (post.value.body_html || '').replace(headingIdRe, (match, tag, attrs, inner) => {
    if (/\bid\s*=/.test(attrs)) return match
    const text = inner.replace(/<[^>]*>/g, '').trim()
    const slug = text
      .toLowerCase()
      .replace(/[^a-z0-9\u00C0-\u024F\u0370-\u1FFF\u3040-\uD7FF\s-]/gi, '')
      .replace(/\s+/g, '-')
      .replace(/(^-|-$)/g, '')
    generatedHeadingCount += 1
    const id = slug || `h-${generatedHeadingCount}`
    return `<${tag}${attrs} id="${id}">${inner}</${tag}>`
  })
})

const tableWrappedHtml = computed(() =>
  processedHtml.value.replace(/<table[\s\S]*?<\/table>/g, (m) => `<div class="table-wrap">${m}</div>`),
)

const processedTocHeadings = computed<Array<{ depth: number; slug: string; text: string }>>(() => {
  const headings: Array<{ depth: number; slug: string; text: string }> = []
  const tocRe = /<(h[2-4])\s[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/gi
  let tocMatch: RegExpExecArray | null
  while ((tocMatch = tocRe.exec(processedHtml.value)) !== null) {
    const text = tocMatch[3]
      .replace(/<[^>]*>/g, '')
      .replace(/&#(\d+);/g, (_, n) =>
        Number(n) <= 0x10ffff ? String.fromCodePoint(Number(n)) : '\uFFFD',
      )
      .replace(/&#x([0-9a-f]+);/gi, (_, n) =>
        parseInt(n, 16) <= 0x10ffff ? String.fromCodePoint(parseInt(n, 16)) : '\uFFFD',
      )
      .replace(/&nbsp;/g, ' ')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ')
      .trim()
    headings.push({ depth: Number(tocMatch[1].slice(1)), slug: tocMatch[2], text })
  }
  return headings
})

const related = computed(() =>
  relatedResult.value?.status === 'ok'
    ? relatedPosts(postData.value, relatedResult.value.data)
    : [],
)

const readMinutes = computed(() =>
  Math.max(
    1,
    Math.ceil(
      (post.value.body_html || '').replace(/<[^>]*>/g, '').trim().split(/\s+/).length / 200,
    ),
  ),
)

function formatDate(date: Date): string {
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

function handleImgError(e: Event) {
  const img = e.target as HTMLImageElement | null
  if (img && !img.src.endsWith('/blog/placeholder.svg')) {
    img.src = '/blog/placeholder.svg'
  }
}

useSiteSeo({
  title: () => metaTitle.value,
  description: () => metaDescription.value,
  noindex: () => post.value.data.seo?.noindex ?? false,
  image: () => ogImageRef.value,
  imageAlt: () => ogImageAlt.value,
  type: 'article',
  publishedTime: () => post.value.data.publishDate.toISOString(),
  modifiedTime: () => (post.value.data.updateDate || post.value.data.publishDate).toISOString(),
  author: () => authorInfo.value.name,
  adsense: true,
})

useHead({
  script: [
    {
      key: 'blog-post-ld',
      type: 'application/ld+json',
      innerHTML: () => serializeJsonLd(blogPostSchema.value),
    },
    {
      key: 'blog-breadcrumb-ld',
      type: 'application/ld+json',
      innerHTML: () => serializeJsonLd(breadcrumbSchema.value),
    },
  ],
})

const readingProgress = ref(0)
const activeHeadingId = ref<string | null>(null)
const mobileTocRef = ref<HTMLDetailsElement | null>(null)

function closeMobileToc() {
  mobileTocRef.value?.removeAttribute('open')
}

let scrollMilestone = 0
const scrollThresholds = [25, 50, 75, 90]
let observer: IntersectionObserver | null = null

function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight
  const pct = Math.max(0, Math.min(100, (window.scrollY / Math.max(1, max)) * 100))
  readingProgress.value = pct

  if (max <= 0) return
  for (const threshold of scrollThresholds) {
    if (pct >= threshold && scrollMilestone < threshold) {
      scrollMilestone = threshold
      const w = window as unknown as { gtag?: (...args: unknown[]) => void }
      if (typeof w.gtag === 'function') {
        w.gtag('event', 'blog_scroll', { percent: threshold, slug: window.location.pathname })
      }
    }
  }
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  if (processedTocHeadings.value.length > 0 && 'IntersectionObserver' in window) {
    const headingEls = Array.from(
      document.querySelectorAll('.prose h2[id], .prose h3[id], .prose h4[id]'),
    )
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            activeHeadingId.value = entry.target.id
          }
        }
      },
      { rootMargin: '-15% 0px -70% 0px' },
    )
    headingEls.forEach((h) => observer?.observe(h))
  }

  document.querySelectorAll('.adsbygoogle').forEach(() => {
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] }
      w.adsbygoogle = w.adsbygoogle || []
      w.adsbygoogle.push({})
    } catch {
      // Ignore AdSense errors when blocked
    }
  })
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  observer?.disconnect()
  observer = null
})
</script>

<template>
  <div>
    <div
      id="reading-progress-bar"
      class="fixed top-0 left-0 h-1 bg-primary z-[100] transition-all duration-150"
      :style="{ width: `${readingProgress}%` }"
    />
    <Navigation />

    <main id="main-content" class="article-page container mx-auto px-4 pt-24 pb-6">
      <section class="article-header px-4 py-6 sm:py-8 md:py-10">
        <div class="mx-auto max-w-5xl">
          <nav class="text-sm mb-3" aria-label="Breadcrumb">
            <NuxtLink to="/id" class="text-muted-foreground hover:text-foreground">Home</NuxtLink>
            <span class="mx-2 text-muted-foreground">/</span>
            <NuxtLink to="/id/blog" class="text-muted-foreground hover:text-foreground">
              Blog
            </NuxtLink>
            <span class="mx-2 text-muted-foreground">/</span>
            <span aria-current="page" class="text-foreground">{{ post.data.title }}</span>
          </nav>

          <div class="flex flex-wrap items-center gap-2 mb-4">
            <span
              v-if="post.data.category"
              class="glass-pill rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary border-primary/30"
            >
              {{ post.data.category }}
            </span>
            <span
              v-if="processedTocHeadings.length > 0"
              class="glass-pill rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent border-accent/30"
            >
              TOC
            </span>
          </div>

          <h1 class="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
            {{ post.data.title }}
          </h1>
          <p v-if="post.data.description" class="article-intro text-base sm:text-lg text-muted-foreground mb-6">
            {{ post.data.description }}
          </p>

          <div class="article-meta p-4 mb-6">
            <div class="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <div class="flex items-center gap-2">
                <User class="h-4 w-4" aria-hidden="true" />
                <a :href="authorInfo.url">{{ authorInfo.name }}</a>
              </div>
              <span aria-hidden="true">•</span>
              <div class="flex items-center gap-2">
                <Calendar class="h-4 w-4" aria-hidden="true" />
                <time :datetime="post.data.publishDate.toISOString()">
                  {{ formatDate(post.data.publishDate) }}
                </time>
              </div>
              <template v-if="post.data.updateDate">
                <span aria-hidden="true">•</span>
                <div class="flex items-center gap-2">
                  <Calendar class="h-4 w-4" aria-hidden="true" />
                  <time :datetime="post.data.updateDate.toISOString()">
                    Updated {{ formatDate(post.data.updateDate) }}
                  </time>
                </div>
              </template>
              <span aria-hidden="true">•</span>
              <div class="flex items-center gap-2">
                <Clock class="h-4 w-4" aria-hidden="true" />
                <span>{{ readMinutes }} menit baca</span>
              </div>
            </div>
          </div>

          <div class="mb-6 aspect-[40/21] overflow-hidden rounded-xl bg-card/30">
            <SmoothImage
              :src="post.data.image"
              fallback-src="/blog/placeholder.svg"
              :alt="post.data.imageAlt || post.data.title"
              width="1200"
              height="630"
              img-class="object-cover"
              loading="eager"
              fetchpriority="high"
              decoding="async"
            />
          </div>

          <div v-if="post.data.tags?.length > 0" class="flex flex-wrap gap-2 mb-6">
            <NuxtLink
              v-for="tag in post.data.tags"
              :key="tag"
              :to="tagPath(tag)"
              class="glass-pill rounded-full px-2 py-0.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground border-border/10"
            >
              #{{ tag }}
            </NuxtLink>
          </div>
        </div>
      </section>

      <section class="px-4 pb-6">
        <div class="mx-auto max-w-5xl">
          <AdUnit format="horizontal" class-name="rounded-xl overflow-hidden" />
        </div>
      </section>

      <section class="px-4 pb-12">
        <div class="article-layout mx-auto max-w-6xl grid grid-cols-12 gap-8">
          <aside
            v-if="processedTocHeadings.length > 0"
            class="article-sidebar hidden lg:block col-span-3"
          >
            <div class="sticky top-32 space-y-6">
              <div class="glass-panel p-4">
                <nav aria-label="Table of contents">
                  <h2 class="toc-title">Dalam artikel ini</h2>
                  <ul class="space-y-2">
                    <li v-for="h in processedTocHeadings" :key="h.slug">
                      <a
                        :href="`#${h.slug}`"
                        :class="['toc-link', { 'toc-active': activeHeadingId === h.slug }]"
                      >
                        {{ h.text }}
                      </a>
                    </li>
                  </ul>
                </nav>
              </div>
              <AdUnit format="vertical" class-name="rounded-xl overflow-hidden" />
            </div>
          </aside>

          <article
            class="col-span-12 lg:col-span-9 prose prose-lg prose-invert max-w-none"
            v-html="tableWrappedHtml"
          />
        </div>
      </section>

      <section class="px-4 pb-6">
        <div class="mx-auto max-w-5xl">
          <AdUnit format="auto" class-name="rounded-xl overflow-hidden" />
        </div>
      </section>

      <section class="px-4 pb-6">
        <SocialShare
          :title="post.data.title"
          :url="canonical"
          :description="post.data.description"
          :image="post.data.image ?? undefined"
          :show-labels="true"
        />
      </section>

      <section class="px-4 pb-6">
        <div class="glass-panel p-6">
          <div class="flex items-center gap-3">
            <div class="h-12 w-12 rounded-full bg-card/30 flex items-center justify-center">A</div>
            <div>
              <NuxtLink :to="lp('/about')" class="font-semibold hover:text-primary">
                {{ authorInfo.name }}
              </NuxtLink>
              <div class="text-xs text-muted-foreground">Tim editorial</div>
            </div>
          </div>
          <p class="mt-3 text-sm text-muted-foreground">{{ authorInfo.bio }}</p>
          <NuxtLink
            :to="lp('/editorial-policy')"
            class="mt-2 inline-block text-sm font-semibold text-primary hover:text-primary/80"
          >
            Kebijakan editorial
          </NuxtLink>
        </div>
      </section>

      <section v-if="related.length > 0" class="px-4 pb-8">
        <div class="mx-auto max-w-5xl">
          <h2 class="mb-4 text-2xl font-bold">Artikel terkait</h2>
          <ul class="grid gap-3 sm:grid-cols-3">
            <li v-for="item in related" :key="item.slug">
              <NuxtLink class="text-primary hover:underline" :to="blogPath(item.slug)">
                {{ item.title }}
              </NuxtLink>
            </li>
          </ul>
        </div>
      </section>

      <section class="px-4 pb-12">
        <NuxtLink to="/id/blog" class="text-sm font-semibold text-primary hover:text-primary/80">
          &larr; {{ t('blog.backToBlog') || 'Back to Blog' }}
        </NuxtLink>
      </section>

      <details
        v-if="processedTocHeadings.length > 0"
        ref="mobileTocRef"
        class="mobile-toc lg:hidden"
      >
        <summary><List :size="18" aria-hidden="true" /> Dalam artikel ini</summary>
        <nav aria-label="Daftar isi">
          <a
            v-for="h in processedTocHeadings"
            :key="h.slug"
            :href="`#${h.slug}`"
            :class="['toc-link', { 'toc-active': activeHeadingId === h.slug }]"
            @click="closeMobileToc"
          >
            {{ h.text }}
          </a>
        </nav>
      </details>

      <div id="wa-floating" class="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
        <a
          :href="
            waLink(
              'Halo Ekalliptus, saya baru membaca artikel di blog dan ingin konsultasi lebih lanjut.',
            )
          "
          target="_blank"
          rel="noopener noreferrer"
          class="rounded-full bg-green-500 hover:bg-green-600 text-white p-3.5 shadow-lg transition-all hover:scale-110"
          aria-label="Chat via WhatsApp"
        >
          <svg class="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"
            />
          </svg>
        </a>
      </div>
    </main>
  </div>
</template>
