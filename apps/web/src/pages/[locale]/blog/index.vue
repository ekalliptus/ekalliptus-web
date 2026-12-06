<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { createError, useAsyncData, useHead, useRuntimeConfig } from '#imports'
import { ArrowRight, Calendar, Clock, User } from 'lucide-vue-next'
import AdUnit from '~/components/AdUnit.vue'
import Navigation from '~/components/Navigation.vue'
import SmoothImage from '~/components/SmoothImage.vue'
import { useSiteLocale } from '~/composables/useSiteLocale'
import { useSiteSeo } from '~/composables/useSiteSeo'
import { serializeJsonLd } from '~/lib/article-html'
import { blogPath, dedupeFeatured, tagPath } from '~/lib/blog'
import { fetchErpPublishedPostSummaries, normalizeBlogImage } from '~/lib/blog-api'

const { locale, publicPathname, t } = useSiteLocale()
if (locale.value !== 'id') {
  throw createError({ statusCode: 404, statusMessage: 'Page Not Found', fatal: true })
}

const config = useRuntimeConfig()
const siteUrl = (config.public.siteUrl as string) || 'https://ekalliptus.com'

const { data: postsResult } = await useAsyncData('blog-published-summaries', () =>
  fetchErpPublishedPostSummaries('id', undefined, { useSameOriginProxy: !import.meta.server }),
)

if (!postsResult.value || postsResult.value.status === 'error') {
  throw createError({ statusCode: 503, statusMessage: 'Service Temporarily Unavailable' })
}

const postsData = computed(() => (postsResult.value?.status === 'ok' ? postsResult.value.data : []))

const mappedPosts = computed(() =>
  postsData.value.map((p) => ({
    id: p.slug,
    raw: p,
    data: {
      title: p.title,
      description: p.description,
      publishDate: new Date(p.publish_date),
      updateDate: p.update_date ? new Date(p.update_date) : null,
      category: p.category,
      tags: p.tags,
      author: p.author,
      image: normalizeBlogImage(p.image),
      imageAlt: p.image_alt,
      featured: p.featured,
      seo: {
        metaTitle: p.seo_meta_title,
        metaDescription: p.seo_meta_description,
        noindex: p.seo_noindex,
      },
    },
  })),
)

const deduped = computed(() =>
  dedupeFeatured(
    mappedPosts.value.map(({ id, raw, data }) => ({
      ...raw,
      id,
      templateData: data,
    })),
  ),
)

const featuredPost = computed(() =>
  deduped.value.featured
    ? { id: deduped.value.featured.id, data: deduped.value.featured.templateData }
    : null,
)
const gridPosts = computed(() =>
  deduped.value.posts.map((post) => ({ id: post.id, data: post.templateData })),
)
const categories = computed(() => [...new Set(mappedPosts.value.map((p) => p.data.category))])

const selectedCategory = ref<string>('all')

const showFeatured = computed(
  () =>
    Boolean(featuredPost.value) &&
    (selectedCategory.value === 'all' || featuredPost.value?.data.category === selectedCategory.value),
)

const visibleGridPosts = computed(() =>
  selectedCategory.value === 'all'
    ? gridPosts.value
    : gridPosts.value.filter((post) => post.data.category === selectedCategory.value),
)

const hasVisiblePosts = computed(() => showFeatured.value || visibleGridPosts.value.length > 0)

const canonical = computed(() => new URL(publicPathname.value, siteUrl).toString())

const blogSchema = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'Blog',
  name: 'Ekalliptus Digital Blog',
  description: `Artikel & insight tentang web development, mobile app, WordPress, dan multimedia editing oleh ${t('blog.title')}.`,
  url: canonical.value,
  publisher: { '@id': `${siteUrl}#organization` },
  blogPost: mappedPosts.value.slice(0, 10).map((post) => ({
    '@type': 'BlogPosting',
    headline: post.data.title,
    url: new URL(blogPath(post.id), siteUrl).toString(),
    datePublished: post.data.publishDate.toISOString(),
    dateModified: post.data.updateDate
      ? post.data.updateDate.toISOString()
      : post.data.publishDate.toISOString(),
    author: { '@id': `${siteUrl}#organization` },
    description: post.data.description,
  })),
}))

function formatPublishDate(date: Date, month: 'long' | 'short'): string {
  return date.toLocaleDateString('id-ID', { day: 'numeric', month, year: 'numeric' })
}

function handleImgError(e: Event) {
  const img = e.target as HTMLImageElement | null
  if (img && !img.src.endsWith('/blog/placeholder.svg')) {
    img.src = '/blog/placeholder.svg'
  }
}

useSiteSeo({
  title: () => t('blog.metaTitle'),
  description: () => t('blog.metaDescription'),
  image: '/og-image.webp',
  imageAlt: 'Ekalliptus Digital Blog',
  adsense: true,
})

useHead({
  script: [
    {
      key: 'blog-collection-ld',
      type: 'application/ld+json',
      innerHTML: () => serializeJsonLd(blogSchema.value),
    },
  ],
})

onMounted(() => {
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
</script>

<template>
  <div>
    <Navigation />

    <main
      id="main-content"
      class="blog-index relative z-0 flex min-h-screen flex-col pt-14 sm:pt-16 md:pt-20"
    >
      <div class="relative flex flex-col pb-16">
        <section class="blog-masthead px-4 py-12 sm:py-16 md:py-20">
          <div class="mx-auto max-w-5xl text-center">
            <div
              class="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 sm:px-5 py-2 text-[0.6rem] sm:text-[0.65rem] font-semibold uppercase tracking-[0.5em] sm:tracking-[0.6em] text-primary mb-6"
            >
              <Clock class="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              <span>{{ t('blog.badge') }}</span>
            </div>

            <h1 class="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4 sm:mb-6">
              {{ t('blog.title') }}
            </h1>

            <p class="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              {{ t('blog.description') }}
            </p>

            <div class="flex flex-wrap justify-center gap-2 sm:gap-3 mb-6">
              <button
                type="button"
                data-category="all"
                :aria-pressed="selectedCategory === 'all' ? 'true' : 'false'"
                class="category-btn rounded-full px-4 py-2 text-xs font-medium transition-all bg-primary text-primary-foreground hover:bg-primary/90"
                @click="selectedCategory = 'all'"
              >
                Semua
              </button>
              <button
                v-for="category in categories"
                :key="category"
                type="button"
                :data-category="category"
                :aria-pressed="selectedCategory === category ? 'true' : 'false'"
                class="category-btn rounded-full px-4 py-2 text-xs font-medium transition-all bg-card/30 text-foreground hover:bg-card/50 border border-border/20"
                @click="selectedCategory = category"
              >
                {{ category }}
              </button>
            </div>

            <div class="flex items-center justify-center gap-4">
              <a
                href="/blog/rss.xml"
                class="inline-flex items-center gap-2 min-h-[44px] px-2 py-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                title="Subscribe via RSS"
              >
                <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M6.18 15.64a2.18 2.18 0 0 1 2.18 2.18C8.36 19 7.38 20 6.18 20C5 20 4 19 4 17.82a2.18 2.18 0 0 1 2.18-2.18M4 4.44A15.56 15.56 0 0 1 19.56 20h-2.83A12.73 12.73 0 0 0 4 6.83V4.44m0 5.66a9.9 9.9 0 0 1 9.9 9.9h-2.83A7.07 7.07 0 0 0 4 12.93V10.1Z"
                  />
                </svg>
                RSS Feed
              </a>
              <a
                href="/blog/feed.json"
                class="inline-flex items-center gap-2 min-h-[44px] px-2 py-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                title="Subscribe via JSON Feed"
              >
                <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8zm-1-13a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm-3 7a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm8 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm-4 4a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"
                  />
                </svg>
                JSON Feed
              </a>
            </div>
          </div>
        </section>

        <section v-if="featuredPost && showFeatured" class="px-4 pb-8">
          <div class="mx-auto max-w-6xl">
            <article
              class="featured-story blog-card group rounded-2xl glass-panel neon-border overflow-hidden transition-all hover:border-primary/40"
              :data-category="featuredPost.data.category"
            >
              <div class="flex flex-col lg:flex-row">
                <NuxtLink
                  v-if="featuredPost.data.image"
                  :to="blogPath(featuredPost.id)"
                  class="block lg:w-1/2 aspect-video lg:aspect-auto overflow-hidden"
                >
                  <SmoothImage
                    :src="featuredPost.data.image"
                    fallback-src="/blog/placeholder.svg"
                    :alt="featuredPost.data.imageAlt || featuredPost.data.title"
                    width="1200"
                    height="630"
                    img-class="object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="eager"
                    fetchpriority="high"
                    decoding="async"
                  />
                </NuxtLink>
                <div class="flex-1 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
                  <div class="flex items-center gap-2 mb-4">
                    <span
                      class="glass-pill rounded-full px-4 py-1.5 text-[0.65rem] font-semibold uppercase tracking-wider text-primary border-primary/30"
                    >
                      {{ featuredPost.data.category }}
                    </span>
                    <span
                      class="glass-pill rounded-full px-4 py-1.5 text-[0.65rem] font-semibold uppercase tracking-wider text-accent border-accent/30"
                    >
                      {{ t('blog.badges.featured') }}
                    </span>
                  </div>
                  <h2
                    class="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mb-4 group-hover:text-primary transition-colors leading-tight"
                  >
                    <NuxtLink :to="blogPath(featuredPost.id)">
                      {{ featuredPost.data.title }}
                    </NuxtLink>
                  </h2>
                  <p
                    class="text-sm sm:text-base text-muted-foreground mb-6 line-clamp-3 leading-relaxed"
                  >
                    {{ featuredPost.data.description }}
                  </p>
                  <div class="flex items-center gap-4 text-xs text-muted-foreground mb-6">
                    <div class="flex items-center gap-1.5">
                      <Calendar class="h-3.5 w-3.5" aria-hidden="true" />
                      <time :datetime="featuredPost.data.publishDate.toISOString()">
                        {{ formatPublishDate(featuredPost.data.publishDate, 'long') }}
                      </time>
                    </div>
                    <div class="flex items-center gap-1.5">
                      <User class="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{{ featuredPost.data.author }}</span>
                    </div>
                  </div>
                  <NuxtLink
                    :to="blogPath(featuredPost.id)"
                    class="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/80 transition-colors group/link"
                  >
                    {{ t('blog.readMore') }}
                    <ArrowRight
                      class="h-4 w-4 transition-transform group-hover/link:translate-x-1"
                      aria-hidden="true"
                    />
                  </NuxtLink>
                </div>
              </div>
            </article>
          </div>
        </section>

        <section class="px-4 pb-8">
          <div class="mx-auto max-w-6xl">
            <AdUnit format="horizontal" class-name="rounded-xl overflow-hidden" />
          </div>
        </section>

        <section class="px-4 pb-12">
          <div class="mx-auto max-w-6xl">
            <div v-if="mappedPosts.length === 0" class="text-center py-16">
              <p class="text-muted-foreground mb-4">Belum ada artikel yang tersedia.</p>
              <NuxtLink to="/id" class="text-primary hover:underline">Kembali ke Beranda</NuxtLink>
            </div>

            <div
              v-else-if="visibleGridPosts.length > 0"
              id="posts-grid"
              class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
            >
              <template v-for="(post, index) in visibleGridPosts" :key="post.id">
                <article
                  class="blog-card group rounded-2xl glass-panel bg-card/10 border border-border/20 overflow-hidden transition-all duration-300 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1"
                  :data-category="post.data.category"
                >
                  <NuxtLink
                    :to="blogPath(post.id)"
                    class="block aspect-video overflow-hidden bg-card/30"
                  >
                    <SmoothImage
                      :src="post.data.image || '/blog/placeholder.svg'"
                      fallback-src="/blog/placeholder.svg"
                      :alt="post.data.imageAlt || post.data.title"
                      width="1200"
                      height="630"
                      img-class="object-cover transition-transform duration-500 group-hover:scale-105"
                      :loading="index < 3 ? 'eager' : 'lazy'"
                      decoding="async"
                    />
                  </NuxtLink>

                  <div class="p-5 sm:p-6">
                    <div class="flex items-center gap-2 mb-3">
                      <span
                        class="glass-pill rounded-full px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-primary border-primary/30"
                      >
                        {{ post.data.category }}
                      </span>
                      <span
                        v-if="post.data.featured"
                        class="glass-pill rounded-full px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-accent border-accent/30"
                      >
                        {{ t('blog.badges.featured') }}
                      </span>
                    </div>

                    <h2
                      class="text-lg sm:text-xl font-semibold text-foreground mb-3 line-clamp-2 group-hover:text-primary transition-colors leading-snug"
                    >
                      <NuxtLink :to="blogPath(post.id)" class="cursor-pointer">
                        {{ post.data.title }}
                      </NuxtLink>
                    </h2>

                    <p class="text-sm text-muted-foreground mb-4 line-clamp-2 leading-relaxed">
                      {{ post.data.description }}
                    </p>

                    <div
                      class="flex items-center justify-between text-xs text-muted-foreground pt-4 border-t border-border/10"
                    >
                      <div class="flex items-center gap-1.5">
                        <Calendar class="h-3.5 w-3.5" aria-hidden="true" />
                        <time :datetime="post.data.publishDate.toISOString()">
                          {{ formatPublishDate(post.data.publishDate, 'short') }}
                        </time>
                      </div>
                      <div class="flex items-center gap-1.5">
                        <User class="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{{ post.data.author }}</span>
                      </div>
                    </div>

                    <div v-if="post.data.tags.length > 0" class="flex flex-wrap gap-1.5 mt-4">
                      <NuxtLink
                        v-for="tag in post.data.tags.slice(0, 3)"
                        :key="tag"
                        :to="tagPath(tag)"
                        class="glass-pill rounded-full px-3 py-1.5 text-[0.7rem] text-muted-foreground border-border/10"
                      >
                        #{{ tag }}
                      </NuxtLink>
                    </div>
                  </div>
                </article>

                <div
                  v-if="
                    selectedCategory === 'all' &&
                    (index + 1) % 3 === 0 &&
                    index < visibleGridPosts.length - 1
                  "
                  class="col-span-1 md:col-span-2 lg:col-span-3 ad-in-feed"
                >
                  <AdUnit
                    format="fluid"
                    layout="in-feed"
                    class-name="rounded-xl overflow-hidden"
                  />
                </div>
              </template>
            </div>

            <div
              v-if="mappedPosts.length > 0 && !hasVisiblePosts"
              id="blog-empty-state"
              class="py-16 text-center"
            >
              <p class="text-lg font-medium text-foreground">{{ t('blog.empty.title') }}</p>
              <p class="mt-2 text-sm text-muted-foreground">{{ t('blog.empty.hint') }}</p>
              <button
                type="button"
                data-category="all"
                aria-pressed="false"
                class="category-btn rounded-full px-5 py-2.5 mt-6 text-sm font-medium transition-all bg-primary text-primary-foreground hover:bg-primary/90"
                @click="selectedCategory = 'all'"
              >
                {{ t('blog.empty.showAll') }}
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
