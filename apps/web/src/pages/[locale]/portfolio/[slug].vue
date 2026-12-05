<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { createError, useAsyncData, useHead, useRoute, useRuntimeConfig } from '#imports'
import { ArrowLeft, ArrowUpRight, Check, ExternalLink, MessageCircle } from 'lucide-vue-next'
import Navigation from '~/components/Navigation.vue'
import SmoothImage from '~/components/SmoothImage.vue'
import { useSiteLocale } from '~/composables/useSiteLocale'
import { useSiteSeo } from '~/composables/useSiteSeo'
import { serializeJsonLd } from '~/lib/article-html'
import {
  fetchPublicPortfolio,
  fetchPublicPortfolioBySlug,
  type PublicPortfolioProject,
} from '~/lib/portfolio'
import {
  buildPortfolioWaUrl,
  formatListedPortfolioPrice,
  type PortfolioPurchaseIntent,
} from '~/lib/portfolio-wa'

const route = useRoute()
const { locale, t, lp } = useSiteLocale()
const config = useRuntimeConfig()
const siteUrl = (config.public.siteUrl as string) || 'https://ekalliptus.com'
const baseUrl = import.meta.server ? (config.erpApiBaseUrl as string) : undefined

const slugParam = computed(() => String(route.params.slug ?? ''))

const { data: detailRes } = await useAsyncData(
  () => `portfolio-detail-${slugParam.value}`,
  () =>
    fetchPublicPortfolioBySlug(slugParam.value, {
      baseUrl,
      useSameOriginProxy: !import.meta.server,
    }),
  { watch: [slugParam] },
)

if (!detailRes.value || detailRes.value.status === 'not_found') {
  throw createError({ statusCode: 404, statusMessage: 'Not Found', fatal: true })
}
if (detailRes.value.status === 'error') {
  throw createError({
    statusCode: 503,
    statusMessage: 'Portfolio service temporarily unavailable',
  })
}

const { data: listRes } = await useAsyncData('portfolio-related-list', () =>
  fetchPublicPortfolio({
    limit: 4,
    baseUrl,
    useSameOriginProxy: !import.meta.server,
  }),
)

const item = computed<PublicPortfolioProject>(() => {
  if (detailRes.value?.status === 'ok') return detailRes.value.item
  throw createError({ statusCode: 404, statusMessage: 'Not Found', fatal: true })
})

const relatedItems = computed<PublicPortfolioProject[]>(() =>
  listRes.value?.status === 'ok'
    ? listRes.value.items.filter((other) => other.slug !== item.value.slug).slice(0, 3)
    : [],
)

const canonicalPath = computed(() => lp(`/portfolio/${item.value.slug}`))
const canonical = computed(() => `${siteUrl}${canonicalPath.value}`)

const mediaImages = computed(() => [
  ...(item.value.cover_image_url ? [item.value.cover_image_url] : []),
  ...item.value.gallery_image_urls.filter((u) => u !== item.value.cover_image_url),
])
const primaryImage = computed(() => mediaImages.value[0] ?? null)

const activeImageIndex = ref(0)
const activeImageSrc = computed(() => mediaImages.value[activeImageIndex.value] ?? primaryImage.value)
const activeImageAlt = computed(() =>
  activeImageIndex.value === 0
    ? item.value.title
    : `${item.value.title} (${activeImageIndex.value + 1}/${mediaImages.value.length})`,
)

const listedPriceLabel = computed(() => formatListedPortfolioPrice(item.value, locale.value))
const originalPriceLabel = computed(() =>
  listedPriceLabel.value && item.value.original_price_amount
    ? formatListedPortfolioPrice(
        { price_type: 'fixed', price_amount: item.value.original_price_amount },
        locale.value,
      )
    : null,
)

const buyReadyWaHref = computed(() =>
  buildPortfolioWaUrl({
    title: item.value.title,
    slug: item.value.slug,
    priceLabel: listedPriceLabel.value,
    intent: 'buy_ready',
    pageUrl: canonical.value,
    customIntro: item.value.whatsapp_prefill,
    locale: locale.value,
  }),
)

const customWaHref = computed(() =>
  buildPortfolioWaUrl({
    title: item.value.title,
    slug: item.value.slug,
    priceLabel: listedPriceLabel.value,
    intent: 'custom_similar',
    pageUrl: canonical.value,
    customIntro: item.value.whatsapp_prefill,
    locale: locale.value,
  }),
)

const defaultIntent = computed<PortfolioPurchaseIntent>(() =>
  item.value.offer_type === 'custom_similar' ? 'custom_similar' : 'buy_ready',
)
const selectedIntent = ref<PortfolioPurchaseIntent>(defaultIntent.value)

watch(
  () => item.value.slug,
  () => {
    activeImageIndex.value = 0
    selectedIntent.value = defaultIntent.value
  },
)

const activeWaHref = computed(() =>
  selectedIntent.value === 'custom_similar' ? customWaHref.value : buyReadyWaHref.value,
)

const activeCtaLabel = computed(() => {
  if (item.value.availability_status === 'sold') return t('portfolio.soldViaWa')
  if (selectedIntent.value === 'custom_similar') return t('portfolio.customViaWa')
  return t('portfolio.buyViaWa')
})

const paragraphs = computed(() =>
  item.value.summary
    .split(/\r?\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean),
)

const productSchema = computed(() => {
  const numericPriceDigits = item.value.price_amount?.replace(/\D/g, '') ?? ''
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: item.value.title,
    description: item.value.tagline || item.value.summary.slice(0, 220),
    url: canonical.value,
    ...(primaryImage.value ? { image: mediaImages.value } : {}),
    brand: { '@id': `${siteUrl}#organization` },
    ...(numericPriceDigits && item.value.price_type !== 'negotiable'
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: item.value.currency || 'IDR',
            price: numericPriceDigits,
            availability:
              item.value.availability_status === 'sold'
                ? 'https://schema.org/OutOfStock'
                : 'https://schema.org/InStock',
            url: canonical.value,
          },
        }
      : {}),
  }
})

function relatedPrice(rel: PublicPortfolioProject): string | null {
  return formatListedPortfolioPrice(rel, locale.value)
}

useSiteSeo({
  title: () => `${item.value.title} | ${t('portfolio.detailMetaSuffix')}`,
  description: () => item.value.tagline || t('portfolio.metaDescription'),
  image: () => primaryImage.value ?? '/og-image.webp',
  imageAlt: () => item.value.title,
})

useHead({
  script: [
    {
      key: 'portfolio-product-ld',
      type: 'application/ld+json',
      innerHTML: () => serializeJsonLd(productSchema.value),
    },
  ],
})
</script>

<template>
  <div>
    <Navigation />

    <main id="main-content" class="relative z-0 min-h-screen pt-14 sm:pt-16 md:pt-20">
      <div class="portfolio-shell">
        <header class="portfolio-detail-header">
          <nav
            aria-label="Breadcrumb"
            class="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
          >
            <NuxtLink :to="lp('/')" class="hover:text-foreground hover:underline">
              {{ t('portfolio.breadcrumbHome') }}
            </NuxtLink>
            <span aria-hidden="true">/</span>
            <NuxtLink :to="lp('/portfolio')" class="hover:text-foreground hover:underline">
              {{ t('portfolio.breadcrumbPortfolio') }}
            </NuxtLink>
            <span aria-hidden="true">/</span>
            <span class="font-medium text-foreground">{{ item.title }}</span>
          </nav>

          <div class="portfolio-badge-row mb-3">
            <span class="portfolio-status-pill" :data-status="item.availability_status">
              {{ t(`portfolio.status.${item.availability_status}`) }}
            </span>
            <span class="portfolio-category-tag">
              {{ t(`portfolio.categories.${item.category}`) }}
            </span>
          </div>

          <h1
            class="max-w-4xl text-3xl font-bold leading-tight text-foreground sm:text-4xl lg:text-5xl"
          >
            {{ item.title }}
          </h1>
          <p
            v-if="item.tagline"
            class="mt-3 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            {{ item.tagline }}
          </p>
        </header>

        <div class="portfolio-detail-layout">
          <div class="space-y-8">
            <section :aria-label="t('portfolio.galleryLabel')" class="space-y-3">
              <div class="portfolio-media-frame">
                <SmoothImage
                  v-if="activeImageSrc"
                  img-id="portfolio-main-image"
                  :src="activeImageSrc"
                  :alt="activeImageAlt"
                  width="1280"
                  height="800"
                  loading="eager"
                  fetchpriority="high"
                  decoding="async"
                />
                <div v-else class="portfolio-cover-fallback">
                  <span class="text-xs font-semibold uppercase tracking-wider">
                    {{ t(`portfolio.categories.${item.category}`) }}
                  </span>
                  <strong class="text-3xl font-bold leading-tight">{{ item.title }}</strong>
                </div>
              </div>

              <div
                v-if="mediaImages.length > 1"
                class="flex gap-2.5 overflow-x-auto pb-1"
                role="group"
                :aria-label="t('portfolio.galleryLabel')"
              >
                <button
                  v-for="(imgUrl, idx) in mediaImages"
                  :key="imgUrl"
                  type="button"
                  class="portfolio-thumb-btn"
                  :data-gallery-src="imgUrl"
                  :data-gallery-alt="`${item.title} (${idx + 1}/${mediaImages.length})`"
                  :aria-pressed="activeImageIndex === idx ? 'true' : 'false'"
                  :aria-label="`${t('portfolio.galleryLabel')} ${idx + 1}`"
                  @click="activeImageIndex = idx"
                >
                  <SmoothImage
                    :src="imgUrl"
                    alt=""
                    width="192"
                    height="120"
                    loading="lazy"
                    decoding="async"
                    img-class="object-cover"
                  />
                </button>
              </div>
            </section>

            <section
              v-if="item.demo_url"
              class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-4"
            >
              <div class="min-w-0">
                <p class="text-sm font-semibold text-foreground">{{ t('portfolio.viewDemo') }}</p>
                <p class="truncate font-mono text-xs text-muted-foreground">{{ item.demo_url }}</p>
              </div>
              <a
                :href="item.demo_url"
                target="_blank"
                rel="noopener noreferrer"
                class="portfolio-btn-secondary"
              >
                <span>{{ t('portfolio.viewDemo') }}</span>
                <ExternalLink :size="16" aria-hidden="true" />
              </a>
            </section>

            <section v-if="paragraphs.length > 0" class="space-y-3">
              <h2 class="text-2xl font-bold text-foreground">{{ t('portfolio.aboutProject') }}</h2>
              <div class="space-y-3 text-base leading-relaxed text-muted-foreground">
                <p v-for="(paragraph, idx) in paragraphs" :key="idx" class="whitespace-pre-line">
                  {{ paragraph }}
                </p>
              </div>
            </section>

            <section v-if="item.highlights.length > 0" class="space-y-3">
              <h2 class="text-2xl font-bold text-foreground">
                {{ t('portfolio.deliverablesTitle') }}
              </h2>
              <ul class="space-y-2.5">
                <li
                  v-for="(point, idx) in item.highlights"
                  :key="idx"
                  class="flex items-start gap-3 text-sm leading-relaxed text-foreground sm:text-base"
                >
                  <Check :size="18" class="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                  <span>{{ point }}</span>
                </li>
              </ul>
            </section>

            <section v-if="item.tech_stack.length > 0" class="space-y-3">
              <h2 class="text-2xl font-bold text-foreground">
                {{ t('portfolio.techStackTitle') }}
              </h2>
              <div class="portfolio-tech-list">
                <span v-for="tech in item.tech_stack" :key="tech" class="portfolio-tech-chip">
                  {{ tech }}
                </span>
              </div>
            </section>
          </div>

          <aside class="portfolio-buybox" :aria-label="t('portfolio.priceLabel')">
            <div class="portfolio-badge-row">
              <span class="portfolio-status-pill" :data-status="item.availability_status">
                {{ t(`portfolio.status.${item.availability_status}`) }}
              </span>
              <span class="portfolio-category-tag">
                {{ t(`portfolio.offer.${item.offer_type}`) }}
              </span>
            </div>

            <div v-if="listedPriceLabel">
              <p class="text-xs font-medium text-muted-foreground">
                {{ t('portfolio.priceLabel') }}
              </p>
              <div class="mt-1 flex flex-wrap items-baseline gap-2.5">
                <p class="text-3xl font-bold text-foreground">{{ listedPriceLabel }}</p>
                <span
                  v-if="originalPriceLabel"
                  class="text-sm text-muted-foreground line-through"
                >
                  {{ originalPriceLabel }}
                </span>
              </div>
            </div>

            <div
              v-if="item.offer_type === 'hybrid' && item.availability_status !== 'sold'"
              class="portfolio-intent-group"
              role="group"
              :aria-label="t('portfolio.buyReadyOption')"
            >
              <button
                type="button"
                class="portfolio-intent-btn"
                data-wa-intent="buy_ready"
                :aria-pressed="selectedIntent === 'buy_ready' ? 'true' : 'false'"
                @click="selectedIntent = 'buy_ready'"
              >
                {{ t('portfolio.buyReadyOption') }}
              </button>
              <button
                type="button"
                class="portfolio-intent-btn"
                data-wa-intent="custom_similar"
                :aria-pressed="selectedIntent === 'custom_similar' ? 'true' : 'false'"
                @click="selectedIntent = 'custom_similar'"
              >
                {{ t('portfolio.customOption') }}
              </button>
            </div>

            <div class="flex flex-col gap-2.5">
              <a
                id="portfolio-wa-cta"
                :href="activeWaHref"
                target="_blank"
                rel="noopener noreferrer"
                class="portfolio-btn-primary w-full"
              >
                <MessageCircle :size="18" aria-hidden="true" />
                <span id="portfolio-wa-cta-label">{{ activeCtaLabel }}</span>
              </a>

              <a
                v-if="item.demo_url"
                :href="item.demo_url"
                target="_blank"
                rel="noopener noreferrer"
                class="portfolio-btn-secondary w-full"
              >
                <ExternalLink :size="17" aria-hidden="true" />
                <span>{{ t('portfolio.viewDemo') }}</span>
              </a>
            </div>

            <dl
              v-if="item.delivery_estimate || item.client_name"
              class="space-y-2.5 border-t border-border pt-4 text-sm"
            >
              <div v-if="item.delivery_estimate" class="flex items-center justify-between gap-3">
                <dt class="text-muted-foreground">{{ t('portfolio.deliveryLabel') }}</dt>
                <dd class="font-semibold text-foreground">{{ item.delivery_estimate }}</dd>
              </div>
              <div v-if="item.client_name" class="flex items-center justify-between gap-3">
                <dt class="text-muted-foreground">{{ t('portfolio.clientLabel') }}</dt>
                <dd class="font-semibold text-foreground">{{ item.client_name }}</dd>
              </div>
            </dl>

            <div class="border-t border-border pt-4 text-xs">
              <NuxtLink :to="lp('/order')" class="font-semibold text-primary hover:underline">
                {{ t('portfolio.sendOrderForm') }}
              </NuxtLink>
            </div>
          </aside>
        </div>

        <section v-if="relatedItems.length > 0" class="mt-16 border-t border-border pt-12">
          <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 class="text-2xl font-bold text-foreground">{{ t('portfolio.moreProjects') }}</h2>
            <NuxtLink :to="lp('/portfolio')" class="portfolio-btn-secondary">
              <ArrowLeft :size="16" aria-hidden="true" />
              <span>{{ t('portfolio.backToCatalog') }}</span>
            </NuxtLink>
          </div>

          <div class="portfolio-grid">
            <article v-for="rel in relatedItems" :key="rel.id" class="portfolio-card">
              <NuxtLink :to="lp(`/portfolio/${rel.slug}`)" class="portfolio-media-frame">
                <SmoothImage
                  v-if="rel.cover_image_url"
                  :src="rel.cover_image_url"
                  :alt="rel.title"
                  width="960"
                  height="600"
                  loading="lazy"
                  decoding="async"
                />
                <div v-else class="portfolio-cover-fallback">
                  <span class="text-xs font-semibold uppercase tracking-wider">
                    {{ t(`portfolio.categories.${rel.category}`) }}
                  </span>
                  <strong class="text-xl font-bold leading-tight">{{ rel.title }}</strong>
                </div>
              </NuxtLink>

              <div class="portfolio-card-body">
                <h3 class="text-lg font-bold text-foreground">
                  <NuxtLink :to="lp(`/portfolio/${rel.slug}`)" class="hover:underline">
                    {{ rel.title }}
                  </NuxtLink>
                </h3>
                <p v-if="relatedPrice(rel)" class="text-base font-bold text-foreground">
                  {{ relatedPrice(rel) }}
                </p>
                <div class="portfolio-actions">
                  <NuxtLink :to="lp(`/portfolio/${rel.slug}`)" class="portfolio-btn-secondary">
                    <span>{{ t('portfolio.viewDetail') }}</span>
                    <ArrowUpRight :size="16" aria-hidden="true" />
                  </NuxtLink>
                </div>
              </div>
            </article>
          </div>
        </section>

        <div v-else class="mt-12 border-t border-border pt-8">
          <NuxtLink :to="lp('/portfolio')" class="portfolio-btn-secondary">
            <ArrowLeft :size="16" aria-hidden="true" />
            <span>{{ t('portfolio.backToCatalog') }}</span>
          </NuxtLink>
        </div>
      </div>
    </main>
  </div>
</template>
