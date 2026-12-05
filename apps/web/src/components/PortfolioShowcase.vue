<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAsyncData, useRuntimeConfig } from '#imports'
import { ArrowUpRight, ExternalLink, MessageCircle, RefreshCw } from 'lucide-vue-next'
import SmoothImage from './SmoothImage.vue'
import { useParallaxMedia, useScrollReveal } from '../composables/useScrollMotion'
import { useSiteLocale } from '../composables/useSiteLocale'
import { waLink } from '../lib/constants'
import { fetchPublicPortfolio, type PublicPortfolioProject } from '../lib/portfolio'
import { buildPortfolioWaUrl, formatListedPortfolioPrice } from '../lib/portfolio-wa'

const { t, locale, lp } = useSiteLocale()
const config = useRuntimeConfig()
const serverBaseUrl = import.meta.server ? (config.erpApiBaseUrl as string) : undefined
const sectionRef = ref<HTMLElement | null>(null)
const flagshipMediaRef = ref<HTMLElement | null>(null)
useScrollReveal(sectionRef)
useParallaxMedia(flagshipMediaRef, 14)

const {
  data: res,
  pending,
  refresh,
} = await useAsyncData('portfolio-showcase', () =>
  fetchPublicPortfolio({
    featured: true,
    limit: 4,
    baseUrl: serverBaseUrl,
    useSameOriginProxy: !import.meta.server,
  }),
)

const items = computed<PublicPortfolioProject[]>(() =>
  res.value?.status === 'ok' ? res.value.items : [],
)
const featured = computed<PublicPortfolioProject | null>(() => items.value[0] ?? null)
const companions = computed<PublicPortfolioProject[]>(() => items.value.slice(1))
const isError = computed(() => res.value?.status === 'error')

function buildCardWa(item: PublicPortfolioProject): string {
  const priceLabel = formatListedPortfolioPrice(item, locale.value)
  const intent = item.offer_type === 'custom_similar' ? 'custom_similar' : 'buy_ready'
  return buildPortfolioWaUrl({
    title: item.title,
    slug: item.slug,
    priceLabel,
    intent,
    pageUrl: `https://ekalliptus.com${lp(`/portfolio/${item.slug}`)}`,
    customIntro: item.whatsapp_prefill,
    locale: locale.value,
  })
}

function statusLabel(item: PublicPortfolioProject): string {
  return t(`portfolio.status.${item.availability_status}`)
}

function ctaLabel(item: PublicPortfolioProject): string {
  if (item.availability_status === 'sold') return t('portfolio.soldViaWa')
  if (item.offer_type === 'custom_similar') return t('portfolio.customViaWa')
  return t('portfolio.buyViaWa')
}

function listedPrice(item: PublicPortfolioProject): string | null {
  return formatListedPortfolioPrice(item, locale.value)
}
</script>

<template>
  <section id="portfolio" ref="sectionRef" class="portfolio-showcase-band content-vis scroll-mt-24">
    <div class="portfolio-band-head" data-reveal>
      <div>
        <h2>{{ t('portfolio.homeTitle') }}</h2>
        <p>{{ t('portfolio.homeSubtitle') }}</p>
      </div>
      <NuxtLink :to="lp('/portfolio')" class="portfolio-btn-secondary">
        <span>{{ t('portfolio.homeViewAll') }}</span>
        <ArrowUpRight :size="18" aria-hidden="true" />
      </NuxtLink>
    </div>

    <div
      v-if="pending && !res"
      class="mx-auto max-w-[1216px] space-y-8"
      aria-busy="true"
    >
      <div class="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div class="aspect-[16/10] w-full rounded-xl skel-bone" />
          <div class="flex flex-col justify-center gap-4">
            <div class="h-6 w-36 rounded-full skel-bone" />
            <div class="h-8 w-3/4 rounded-lg skel-bone" />
            <div class="h-16 w-full rounded-lg skel-bone" />
            <div class="h-11 w-48 rounded-lg skel-bone" />
          </div>
        </div>
      </div>
      <div class="portfolio-grid">
        <div
          v-for="idx in 2"
          :key="idx"
          class="rounded-2xl border border-border bg-card p-5 space-y-4"
        >
          <div class="aspect-[16/10] w-full rounded-xl skel-bone" />
          <div class="h-5 w-28 rounded-full skel-bone" />
          <div class="h-7 w-4/5 rounded-lg skel-bone" />
          <div class="h-11 w-40 rounded-lg skel-bone" />
        </div>
      </div>
    </div>

    <div
      v-else-if="isError"
      class="mx-auto max-w-[1216px] rounded-2xl border border-border bg-card p-6 sm:p-8"
    >
      <h3 class="text-lg font-bold text-foreground">{{ t('portfolio.errorTitle') }}</h3>
      <p class="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {{ t('portfolio.errorBody') }}
      </p>
      <div class="mt-5 flex flex-wrap gap-3">
        <button type="button" class="portfolio-btn-secondary" @click="() => refresh()">
          <RefreshCw :size="16" aria-hidden="true" />
          <span>{{ t('portfolio.retryButton') }}</span>
        </button>
        <a
          :href="waLink('Halo Ekalliptus, saya ingin menanyakan daftar project portofolio terbaru.')"
          target="_blank"
          rel="noopener noreferrer"
          class="portfolio-btn-primary"
        >
          <MessageCircle :size="17" aria-hidden="true" />
          <span>{{ t('portfolio.homeEmptyCta') }}</span>
        </a>
      </div>
    </div>

    <div v-else-if="featured">
      <article class="portfolio-flagship" data-reveal>
        <NuxtLink
          ref="flagshipMediaRef"
          :to="lp(`/portfolio/${featured.slug}`)"
          class="portfolio-media-frame"
        >
          <SmoothImage
            v-if="featured.cover_image_url"
            :src="featured.cover_image_url"
            :alt="featured.title"
            width="1280"
            height="800"
            loading="lazy"
            decoding="async"
            :parallax="true"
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
              {{ statusLabel(featured) }}
            </span>
            <span class="portfolio-category-tag">
              {{ t(`portfolio.categories.${featured.category}`) }}
            </span>
          </div>

          <h3 class="text-2xl font-bold leading-tight text-foreground sm:text-3xl">
            <NuxtLink :to="lp(`/portfolio/${featured.slug}`)" class="hover:underline">
              {{ featured.title }}
            </NuxtLink>
          </h3>

          <p
            v-if="featured.tagline"
            class="text-sm leading-relaxed text-muted-foreground sm:text-base"
          >
            {{ featured.tagline }}
          </p>

          <div v-if="featured.tech_stack.length > 0" class="portfolio-tech-list">
            <span
              v-for="tech in featured.tech_stack.slice(0, 5)"
              :key="tech"
              class="portfolio-tech-chip"
            >
              {{ tech }}
            </span>
          </div>

          <div v-if="listedPrice(featured)" class="pt-1">
            <p class="text-xs font-medium text-muted-foreground">{{ t('portfolio.priceLabel') }}</p>
            <p class="text-2xl font-bold text-foreground">
              {{ listedPrice(featured) }}
            </p>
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

      <div v-if="companions.length > 0" class="portfolio-grid">
        <article
          v-for="(item, idx) in companions"
          :key="item.id"
          class="portfolio-card"
          data-reveal
          :style="{ '--reveal-delay': `${idx * 80}ms` }"
        >
          <NuxtLink :to="lp(`/portfolio/${item.slug}`)" class="portfolio-media-frame">
            <SmoothImage
              v-if="item.cover_image_url"
              :src="item.cover_image_url"
              :alt="item.title"
              width="960"
              height="600"
              loading="lazy"
              decoding="async"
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
                {{ statusLabel(item) }}
              </span>
              <span class="portfolio-category-tag">
                {{ t(`portfolio.categories.${item.category}`) }}
              </span>
            </div>

            <h3 class="text-xl font-bold text-foreground">
              <NuxtLink :to="lp(`/portfolio/${item.slug}`)" class="hover:underline">
                {{ item.title }}
              </NuxtLink>
            </h3>

            <p v-if="item.tagline" class="line-clamp-2 text-sm text-muted-foreground">
              {{ item.tagline }}
            </p>

            <p v-if="listedPrice(item)" class="text-lg font-bold text-foreground">
              {{ listedPrice(item) }}
            </p>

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
    </div>

    <div
      v-else
      class="mx-auto max-w-[1216px] rounded-2xl border border-border bg-card p-6 sm:p-8"
    >
      <h3 class="text-lg font-bold text-foreground">{{ t('portfolio.homeEmptyTitle') }}</h3>
      <p class="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {{ t('portfolio.homeEmptyBody') }}
      </p>
      <div class="mt-5 flex flex-wrap gap-3">
        <a
          :href="waLink('Halo Ekalliptus, saya ingin menanyakan daftar project portofolio terbaru.')"
          target="_blank"
          rel="noopener noreferrer"
          class="portfolio-btn-primary"
        >
          <MessageCircle :size="17" aria-hidden="true" />
          <span>{{ t('portfolio.homeEmptyCta') }}</span>
        </a>
        <NuxtLink :to="lp('/portfolio')" class="portfolio-btn-secondary">
          <span>{{ t('portfolio.homeViewAll') }}</span>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
