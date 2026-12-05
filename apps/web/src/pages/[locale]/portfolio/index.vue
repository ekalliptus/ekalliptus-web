<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAsyncData, useHead, useRuntimeConfig } from '#imports'
import { ArrowUpRight, ExternalLink, MessageCircle } from 'lucide-vue-next'
import Navigation from '~/components/Navigation.vue'
import SmoothImage from '~/components/SmoothImage.vue'
import { useParallaxMedia, useScrollReveal } from '~/composables/useScrollMotion'
import { useSiteLocale } from '~/composables/useSiteLocale'
import { useSiteSeo } from '~/composables/useSiteSeo'
import { serializeJsonLd } from '~/lib/article-html'
import { waLink } from '~/lib/constants'
import { fetchPublicPortfolio, type PublicPortfolioProject } from '~/lib/portfolio'
import { buildPortfolioWaUrl, formatListedPortfolioPrice } from '~/lib/portfolio-wa'

const { locale, publicPathname, t, lp } = useSiteLocale()
const config = useRuntimeConfig()
const siteUrl = (config.public.siteUrl as string) || 'https://ekalliptus.com'
const baseUrl = import.meta.server ? (config.erpApiBaseUrl as string) : undefined

const {
  data: portfolioRes,
  pending,
  refresh,
} = await useAsyncData('public-portfolio-list', () =>
  fetchPublicPortfolio({
    limit: 50,
    baseUrl,
    useSameOriginProxy: !import.meta.server,
  }),
)

const catalogRef = ref<HTMLElement | null>(null)
const flagshipMediaRef = ref<HTMLElement | null>(null)
useScrollReveal(catalogRef)
useParallaxMedia(flagshipMediaRef, 14)

const hasError = computed(() => portfolioRes.value?.status === 'error')
const items = computed<PublicPortfolioProject[]>(() =>
  portfolioRes.value?.status === 'ok' ? portfolioRes.value.items : [],
)
const featured = computed(() => items.value[0] ?? null)
const restItems = computed(() => items.value.slice(1))
const availableCategories = computed(() => [...new Set(items.value.map((item) => item.category))])

const selectedCategory = ref<string>('all')

const showFeatured = computed(
  () =>
    Boolean(featured.value) &&
    (selectedCategory.value === 'all' || featured.value?.category === selectedCategory.value),
)

const visibleRestItems = computed(() =>
  selectedCategory.value === 'all'
    ? restItems.value
    : restItems.value.filter((item) => item.category === selectedCategory.value),
)

const hasVisibleCards = computed(() => showFeatured.value || visibleRestItems.value.length > 0)

function listedPrice(item: PublicPortfolioProject): string | null {
  return formatListedPortfolioPrice(item, locale.value)
}

function originalPrice(item: PublicPortfolioProject): string | null {
  if (!item.original_price_amount) return null
  return formatListedPortfolioPrice(
    { price_type: 'fixed', price_amount: item.original_price_amount },
    locale.value,
  )
}

function buildCardWa(item: PublicPortfolioProject): string {
  const priceLabel = formatListedPortfolioPrice(item, locale.value)
  const intent = item.offer_type === 'custom_similar' ? 'custom_similar' : 'buy_ready'
  return buildPortfolioWaUrl({
    title: item.title,
    slug: item.slug,
    priceLabel,
    intent,
    pageUrl: `${siteUrl}${lp(`/portfolio/${item.slug}`)}`,
    customIntro: item.whatsapp_prefill,
    locale: locale.value,
  })
}

function ctaLabel(item: PublicPortfolioProject): string {
  if (item.availability_status === 'sold') return t('portfolio.soldViaWa')
  if (item.offer_type === 'custom_similar') return t('portfolio.customViaWa')
  return t('portfolio.buyViaWa')
}

const canonical = computed(() => new URL(publicPathname.value, siteUrl).toString())

const catalogSchema = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: t('portfolio.title'),
  description: t('portfolio.metaDescription'),
  url: canonical.value,
  publisher: { '@id': `${siteUrl}#organization` },
  mainEntity: {
    '@type': 'ItemList',
    itemListElement: items.value.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.title,
      url: `${siteUrl}${lp(`/portfolio/${item.slug}`)}`,
    })),
  },
}))

useSiteSeo({
  title: () => t('portfolio.metaTitle'),
  description: () => t('portfolio.metaDescription'),
})

useHead({
  script: [
    {
      key: 'portfolio-collection-ld',
      type: 'application/ld+json',
      innerHTML: () => serializeJsonLd(catalogSchema.value),
    },
  ],
})
</script>

<template>
  <div>
    <Navigation />

    <main id="main-content" class="relative z-0 min-h-screen pt-14 sm:pt-16 md:pt-20">
      <div class="portfolio-shell">
        <header class="portfolio-masthead">
          <h1>{{ t('portfolio.title') }}</h1>
          <p>{{ t('portfolio.subtitle') }}</p>

          <div
            v-if="items.length > 0"
            class="portfolio-filters"
            role="group"
            :aria-label="t('portfolio.allCategories')"
          >
            <button
              type="button"
              class="portfolio-filter-btn"
              data-portfolio-filter="all"
              :aria-pressed="selectedCategory === 'all' ? 'true' : 'false'"
              @click="selectedCategory = 'all'"
            >
              {{ t('portfolio.allCategories') }}
            </button>
            <button
              v-for="cat in availableCategories"
              :key="cat"
              type="button"
              class="portfolio-filter-btn"
              :data-portfolio-filter="cat"
              :aria-pressed="selectedCategory === cat ? 'true' : 'false'"
              @click="selectedCategory = cat"
            >
              {{ t(`portfolio.categories.${cat}`) }}
            </button>
          </div>
        </header>

        <section
          v-if="pending && !portfolioRes"
          class="space-y-8"
          aria-busy="true"
          :aria-label="t('portfolio.pageTitle')"
        >
          <div class="portfolio-flagship">
            <div class="portfolio-media-frame skel-bone" />
            <div class="flex flex-col justify-center gap-4 p-6 sm:p-8">
              <div class="skel-bone h-5 w-28 rounded-full" />
              <div class="skel-bone h-8 w-4/5 rounded-md" />
              <div class="skel-bone h-4 w-full rounded" />
              <div class="skel-bone h-4 w-5/6 rounded" />
              <div class="flex gap-2 pt-2">
                <div class="skel-bone h-10 w-36 rounded-md" />
                <div class="skel-bone h-10 w-28 rounded-md" />
              </div>
            </div>
          </div>
          <div class="portfolio-grid">
            <div v-for="n in 3" :key="n" class="portfolio-card">
              <div class="portfolio-media-frame skel-bone" />
              <div class="portfolio-card-body">
                <div class="skel-bone h-5 w-24 rounded-full" />
                <div class="skel-bone h-6 w-4/5 rounded-md" />
                <div class="skel-bone h-4 w-full rounded" />
                <div class="skel-bone h-9 w-full rounded-md pt-2" />
              </div>
            </div>
          </div>
        </section>

        <section v-else-if="hasError" class="rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 class="text-xl font-bold text-foreground">{{ t('portfolio.errorTitle') }}</h2>
          <p class="mt-2 max-w-2xl text-sm text-muted-foreground">
            {{ t('portfolio.errorBody') }}
          </p>
          <div class="mt-5 flex flex-wrap gap-3">
            <button type="button" class="portfolio-btn-secondary" @click="refresh()">
              <span>{{ t('portfolio.retryButton') }}</span>
            </button>
            <a
              :href="waLink('Halo Ekalliptus, saya ingin menanyakan katalog project portofolio.')"
              target="_blank"
              rel="noopener noreferrer"
              class="portfolio-btn-primary"
            >
              <MessageCircle :size="17" aria-hidden="true" />
              <span>{{ t('portfolio.homeEmptyCta') }}</span>
            </a>
          </div>
        </section>

        <section
          v-else-if="items.length === 0"
          class="rounded-2xl border border-border bg-card p-6 sm:p-8"
        >
          <h2 class="text-xl font-bold text-foreground">{{ t('portfolio.emptyTitle') }}</h2>
          <p class="mt-2 max-w-2xl text-sm text-muted-foreground">
            {{ t('portfolio.emptyBody') }}
          </p>
          <div class="mt-5 flex flex-wrap gap-3">
            <a
              :href="waLink('Halo Ekalliptus, saya ingin melihat demo project portofolio terbaru.')"
              target="_blank"
              rel="noopener noreferrer"
              class="portfolio-btn-primary"
            >
              <MessageCircle :size="17" aria-hidden="true" />
              <span>{{ t('portfolio.homeEmptyCta') }}</span>
            </a>
            <NuxtLink :to="lp('/order')" class="portfolio-btn-secondary">
              <span>{{ t('portfolio.sendOrderForm') }}</span>
            </NuxtLink>
          </div>
        </section>

        <div v-else id="portfolio-catalog-content" ref="catalogRef">
          <article
            v-if="featured && showFeatured"
            class="portfolio-flagship"
            data-reveal
            data-portfolio-card
            :data-category="featured.category"
          >
            <NuxtLink
              ref="flagshipMediaRef"
              :to="lp(`/portfolio/${featured.slug}`)"
              class="portfolio-media-frame"
            >
              <SmoothImage
                v-if="featured.cover_image_url"
                :src="featured.cover_image_url"
                :alt="featured.title"
                :width="1280"
                :height="800"
                loading="eager"
                fetchpriority="high"
                decoding="async"
                :parallax="true"
                wrapper-class="h-full w-full"
              />
              <div v-else class="portfolio-cover-fallback">
                <span class="text-xs font-semibold uppercase tracking-wider">
                  {{ t(`portfolio.categories.${featured.category}`) }}
                </span>
                <strong class="text-2xl font-bold leading-tight">{{ featured.title }}</strong>
              </div>
            </NuxtLink>

            <div class="flex flex-col gap-4">
              <div class="portfolio-badge-row">
                <span class="portfolio-status-pill" :data-status="featured.availability_status">
                  {{ t(`portfolio.status.${featured.availability_status}`) }}
                </span>
                <span class="portfolio-category-tag">
                  {{ t(`portfolio.categories.${featured.category}`) }}
                </span>
              </div>

              <h2 class="text-2xl font-bold leading-tight text-foreground sm:text-3xl">
                <NuxtLink :to="lp(`/portfolio/${featured.slug}`)" class="hover:underline">
                  {{ featured.title }}
                </NuxtLink>
              </h2>

              <p
                v-if="featured.tagline"
                class="text-sm leading-relaxed text-muted-foreground sm:text-base"
              >
                {{ featured.tagline }}
              </p>

              <div v-if="featured.tech_stack.length > 0" class="portfolio-tech-list">
                <span
                  v-for="tech in featured.tech_stack.slice(0, 6)"
                  :key="tech"
                  class="portfolio-tech-chip"
                >
                  {{ tech }}
                </span>
              </div>

              <div v-if="listedPrice(featured)" class="flex flex-wrap items-baseline gap-3 pt-1">
                <p class="text-2xl font-bold text-foreground">
                  {{ listedPrice(featured) }}
                </p>
                <span
                  v-if="originalPrice(featured)"
                  class="text-sm text-muted-foreground line-through"
                >
                  {{ originalPrice(featured) }}
                </span>
              </div>

              <div class="portfolio-actions">
                <a
                  :href="buildCardWa(featured)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="portfolio-btn-primary"
                >
                  <MessageCircle :size="17" aria-hidden="true" />
                  <span>{{ ctaLabel(featured) }}</span>
                </a>
                <NuxtLink :to="lp(`/portfolio/${featured.slug}`)" class="portfolio-btn-secondary">
                  <span>{{ t('portfolio.viewDetail') }}</span>
                  <ArrowUpRight :size="17" aria-hidden="true" />
                </NuxtLink>
                <a
                  v-if="featured.demo_url"
                  :href="featured.demo_url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="portfolio-btn-secondary"
                >
                  <span>{{ t('portfolio.viewDemo') }}</span>
                  <ExternalLink :size="16" aria-hidden="true" />
                </a>
              </div>
            </div>
          </article>

          <div v-if="visibleRestItems.length > 0" class="portfolio-grid">
            <article
              v-for="item in visibleRestItems"
              :key="item.id"
              class="portfolio-card"
              data-reveal
              data-portfolio-card
              :data-category="item.category"
            >
              <NuxtLink :to="lp(`/portfolio/${item.slug}`)" class="portfolio-media-frame">
                <SmoothImage
                  v-if="item.cover_image_url"
                  :src="item.cover_image_url"
                  :alt="item.title"
                  :width="960"
                  :height="600"
                  loading="lazy"
                  decoding="async"
                  wrapper-class="h-full w-full"
                />
                <div v-else class="portfolio-cover-fallback">
                  <span class="text-xs font-semibold uppercase tracking-wider">
                    {{ t(`portfolio.categories.${item.category}`) }}
                  </span>
                  <strong class="text-xl font-bold leading-tight">{{ item.title }}</strong>
                </div>
              </NuxtLink>

              <div class="portfolio-card-body">
                <div class="portfolio-badge-row">
                  <span class="portfolio-status-pill" :data-status="item.availability_status">
                    {{ t(`portfolio.status.${item.availability_status}`) }}
                  </span>
                  <span class="portfolio-category-tag">
                    {{ t(`portfolio.categories.${item.category}`) }}
                  </span>
                </div>

                <h2 class="text-xl font-bold text-foreground">
                  <NuxtLink :to="lp(`/portfolio/${item.slug}`)" class="hover:underline">
                    {{ item.title }}
                  </NuxtLink>
                </h2>

                <p
                  v-if="item.tagline"
                  class="line-clamp-2 text-sm leading-relaxed text-muted-foreground"
                >
                  {{ item.tagline }}
                </p>

                <div v-if="item.tech_stack.length > 0" class="portfolio-tech-list">
                  <span
                    v-for="tech in item.tech_stack.slice(0, 4)"
                    :key="tech"
                    class="portfolio-tech-chip"
                  >
                    {{ tech }}
                  </span>
                </div>

                <div v-if="listedPrice(item)" class="flex flex-wrap items-baseline gap-2.5 pt-1">
                  <p class="text-lg font-bold text-foreground">
                    {{ listedPrice(item) }}
                  </p>
                  <span
                    v-if="originalPrice(item)"
                    class="text-xs text-muted-foreground line-through"
                  >
                    {{ originalPrice(item) }}
                  </span>
                </div>

                <div class="portfolio-actions">
                  <a
                    :href="buildCardWa(item)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="portfolio-btn-primary"
                  >
                    <MessageCircle :size="16" aria-hidden="true" />
                    <span>{{ ctaLabel(item) }}</span>
                  </a>
                  <NuxtLink :to="lp(`/portfolio/${item.slug}`)" class="portfolio-btn-secondary">
                    <span>{{ t('portfolio.viewDetail') }}</span>
                  </NuxtLink>
                </div>
              </div>
            </article>
          </div>

          <div
            v-if="!hasVisibleCards"
            id="portfolio-empty-filter"
            class="rounded-2xl border border-border bg-card p-6 sm:p-8"
          >
            <h2 class="text-lg font-bold text-foreground">
              {{ t('portfolio.emptyFilterTitle') }}
            </h2>
            <p class="mt-2 text-sm text-muted-foreground">
              {{ t('portfolio.emptyFilterBody') }}
            </p>
            <button
              id="portfolio-reset-filter"
              type="button"
              class="portfolio-btn-secondary mt-4"
              @click="selectedCategory = 'all'"
            >
              {{ t('portfolio.resetFilter') }}
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
