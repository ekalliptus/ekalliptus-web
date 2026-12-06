<script setup lang="ts">
import { computed } from 'vue'
import { createError, useAsyncData, useHead, useRoute, useRuntimeConfig } from '#imports'
import { ArrowLeft, Calendar, User } from 'lucide-vue-next'
import Navigation from '~/components/Navigation.vue'
import SmoothImage from '~/components/SmoothImage.vue'
import { useSiteLocale } from '~/composables/useSiteLocale'
import { useSiteSeo } from '~/composables/useSiteSeo'
import { serializeJsonLd } from '~/lib/article-html'
import { blogPath, type BlogPost } from '~/lib/blog'
import { fetchErpPostsByTag, normalizeBlogImage } from '~/lib/blog-api'

const route = useRoute()
const { locale, publicPathname } = useSiteLocale()
if (locale.value !== 'id') {
  throw createError({ statusCode: 404, statusMessage: 'Page Not Found', fatal: true })
}

const config = useRuntimeConfig()
const siteUrl = (config.public.siteUrl as string) || 'https://ekalliptus.com'

const tag = computed(() => {
  const raw = String(route.params.tag ?? '')
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
})

const { data: postsResult } = await useAsyncData(
  `blog-tag-${tag.value}`,
  () => fetchErpPostsByTag(tag.value, 'id', { useSameOriginProxy: !import.meta.server }),
  { watch: [tag] },
)

if (!postsResult.value || postsResult.value.status === 'not_found') {
  throw createError({ statusCode: 404, statusMessage: 'Not Found', fatal: true })
}
if (postsResult.value.status === 'error') {
  throw createError({ statusCode: 503, statusMessage: 'Service Temporarily Unavailable' })
}

const posts = computed<BlogPost[]>(() =>
  postsResult.value?.status === 'ok' ? postsResult.value.data : [],
)

const canonical = computed(() => new URL(publicPathname.value, siteUrl).toString())

const collectionSchema = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: `Artikel dengan tag "${tag.value}"`,
  url: canonical.value,
  description: `Daftar artikel di blog Ekalliptus Digital dengan tag ${tag.value}.`,
  isPartOf: { '@type': 'Blog', name: 'Ekalliptus Digital Blog', url: `${siteUrl}/id/blog` },
}))

function formatPublishDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function handleImgError(e: Event) {
  const img = e.target as HTMLImageElement | null
  if (img && !img.src.endsWith('/blog/placeholder.svg')) {
    img.src = '/blog/placeholder.svg'
  }
}

useSiteSeo({
  title: () => `Artikel Tag "${tag.value}" | Ekalliptus Digital Blog`,
  description: () =>
    `Kumpulan artikel dengan tag ${tag.value} di Ekalliptus Digital. Web development, mobile app, WordPress, dan multimedia editing.`,
})

useHead({
  script: [
    {
      key: 'blog-tag-collection-ld',
      type: 'application/ld+json',
      innerHTML: () => serializeJsonLd(collectionSchema.value),
    },
  ],
})
</script>

<template>
  <div>
    <Navigation />

    <main id="main-content" class="relative z-0 flex min-h-screen flex-col pt-14 sm:pt-16 md:pt-20">
      <div class="container mx-auto max-w-6xl px-4 py-8 sm:py-12">
        <nav class="text-sm mb-6" aria-label="Breadcrumb">
          <NuxtLink to="/id" class="text-muted-foreground hover:text-foreground">Home</NuxtLink>
          <span class="mx-2 text-muted-foreground">/</span>
          <NuxtLink to="/id/blog" class="text-muted-foreground hover:text-foreground">Blog</NuxtLink>
          <span class="mx-2 text-muted-foreground">/</span>
          <span class="text-foreground">Tag: {{ tag }}</span>
        </nav>

        <header class="mb-8">
          <h1 class="text-3xl sm:text-4xl font-bold text-foreground mb-3">
            Artikel dengan tag <span class="text-primary">#{{ tag }}</span>
          </h1>
          <p class="text-muted-foreground">
            Ditemukan {{ posts.length }} artikel dengan tag ini.
          </p>
        </header>

        <div v-if="posts.length === 0" class="glass-panel rounded-2xl p-8 text-center">
          <p class="text-muted-foreground mb-4">Belum ada artikel dengan tag ini.</p>
          <NuxtLink
            to="/id/blog"
            class="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/80"
          >
            <ArrowLeft class="h-4 w-4" aria-hidden="true" /> Kembali ke Blog
          </NuxtLink>
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          <article
            v-for="post in posts"
            :key="post.slug"
            class="group rounded-2xl glass-panel bg-card/10 border border-border/20 overflow-hidden transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1"
          >
            <NuxtLink
              :to="blogPath(post.slug)"
              class="block aspect-video overflow-hidden bg-card/30"
            >
              <SmoothImage
                :src="normalizeBlogImage(post.image)"
                fallback-src="/blog/placeholder.svg"
                :alt="post.image_alt || post.title"
                width="1200"
                height="630"
                img-class="object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
                decoding="async"
              />
            </NuxtLink>
            <div class="p-5 sm:p-6">
              <span
                class="glass-pill rounded-full px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-primary border-primary/30"
              >
                {{ post.category }}
              </span>
              <h2
                class="text-lg sm:text-xl font-semibold text-foreground mt-3 mb-2 group-hover:text-primary transition-colors leading-snug"
              >
                <NuxtLink :to="blogPath(post.slug)">{{ post.title }}</NuxtLink>
              </h2>
              <p class="text-sm text-muted-foreground mb-4 line-clamp-2">{{ post.description }}</p>
              <div
                class="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t border-border/10"
              >
                <div class="flex items-center gap-1.5">
                  <Calendar class="h-3.5 w-3.5" aria-hidden="true" />
                  <time :datetime="new Date(post.publish_date).toISOString()">
                    {{ formatPublishDate(post.publish_date) }}
                  </time>
                </div>
                <div class="flex items-center gap-1.5">
                  <User class="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{{ post.author }}</span>
                </div>
              </div>
            </div>
          </article>
        </div>

        <div class="mt-10">
          <NuxtLink
            to="/id/blog"
            class="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/80"
          >
            <ArrowLeft class="h-4 w-4" aria-hidden="true" /> Kembali ke Blog
          </NuxtLink>
        </div>
      </div>
    </main>
  </div>
</template>
