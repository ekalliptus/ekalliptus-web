<script setup lang="ts">
import { computed } from 'vue'
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-vue-next'
import { useSiteLocale } from '../composables/useSiteLocale'
import { WA_DISPLAY_PHONE, waLink } from '../lib/constants'

const { t, lp } = useSiteLocale()
const year = new Date().getFullYear()

// Internal links follow the active locale; the blog exists only in Indonesian.
const serviceLinks = computed(() => [
  { label: t('services.cards.websiteDevelopment.title'), href: lp('/services/website') },
  { label: t('services.cards.mobileAppDevelopment.title'), href: lp('/services/mobile-app') },
  { label: t('services.cards.websiteMaintenance.title'), href: lp('/services/maintenance') },
])
</script>

<template>
  <footer id="site-footer" class="safe-bottom mt-8 border-t border-border/20 bg-card/5 pt-12 sm:mt-12">
    <div class="mx-auto max-w-6xl px-4">
      <div class="grid grid-cols-2 gap-8 md:grid-cols-4">
        <div class="col-span-2 md:col-span-1">
          <div class="mb-4">
            <img
              src="/ekalliptus-wordmark.webp"
              alt="Ekalliptus Digital"
              width="480"
              height="202"
              class="h-16 w-auto dark:brightness-125"
              loading="lazy"
              decoding="async"
            />
          </div>
          <p class="max-w-xs text-sm leading-relaxed text-muted-foreground">
            {{ t('home.footer.tagline') }}
          </p>
        </div>

        <div>
          <h3 class="mb-4 text-sm font-semibold text-foreground">
            {{ t('home.footer.servicesHeading') }}
          </h3>
          <ul class="space-y-1 sm:space-y-2.5 text-sm">
            <li v-for="s in serviceLinks" :key="s.href">
              <NuxtLink
                :to="s.href"
                class="inline-flex min-h-[44px] sm:min-h-0 items-center text-muted-foreground transition-colors hover:text-primary"
              >
                {{ s.label }}
              </NuxtLink>
            </li>
          </ul>
        </div>

        <div>
          <h3 class="mb-4 text-sm font-semibold text-foreground">
            {{ t('home.footer.companyHeading') }}
          </h3>
          <ul class="space-y-1 sm:space-y-2.5 text-sm">
            <li>
              <NuxtLink
                :to="lp('/portfolio')"
                class="inline-flex min-h-[44px] sm:min-h-0 items-center text-muted-foreground transition-colors hover:text-primary"
              >
                {{ t('home.footer.portfolioLink') }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink
                :to="lp('/about')"
                class="inline-flex min-h-[44px] sm:min-h-0 items-center text-muted-foreground transition-colors hover:text-primary"
              >
                {{ t('home.footer.aboutLink') }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink
                to="/id/blog"
                class="inline-flex min-h-[44px] sm:min-h-0 items-center text-muted-foreground transition-colors hover:text-primary"
              >
                {{ t('home.footer.blogLink') }}
              </NuxtLink>
            </li>
            <li>
              <a
                href="https://bio.ekalliptus.com"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex min-h-[44px] sm:min-h-0 items-center text-muted-foreground transition-colors hover:text-primary"
              >
                {{ t('home.footer.bioLink') }}
              </a>
            </li>
            <li>
              <NuxtLink
                :to="lp('/order')"
                class="inline-flex min-h-[44px] sm:min-h-0 items-center text-muted-foreground transition-colors hover:text-primary"
              >
                {{ t('home.footer.orderLink') }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink
                :to="lp('/editorial-policy')"
                class="inline-flex min-h-[44px] sm:min-h-0 items-center text-muted-foreground transition-colors hover:text-primary"
              >
                Kebijakan Editorial
              </NuxtLink>
            </li>
            <li>
              <NuxtLink
                :to="lp('/privacy-policy')"
                class="inline-flex min-h-[44px] sm:min-h-0 items-center text-muted-foreground transition-colors hover:text-primary"
              >
                {{ t('home.footer.privacyLink') }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink
                :to="lp('/terms-of-service')"
                class="inline-flex min-h-[44px] sm:min-h-0 items-center text-muted-foreground transition-colors hover:text-primary"
              >
                {{ t('home.footer.termsLink') }}
              </NuxtLink>
            </li>
          </ul>
        </div>

        <div>
          <h3 class="mb-4 text-sm font-semibold text-foreground">
            {{ t('home.footer.contactHeading') }}
          </h3>
          <ul class="space-y-1 sm:space-y-2.5 text-sm text-muted-foreground">
            <li>
              <a
                href="mailto:alul@ekalliptus.com"
                class="inline-flex min-h-[44px] sm:min-h-0 items-center gap-2 transition-colors hover:text-primary"
              >
                <Mail class="h-4 w-4 flex-shrink-0" aria-hidden="true" /> alul@ekalliptus.com
              </a>
            </li>
            <li>
              <a
                :href="waLink()"
                class="inline-flex min-h-[44px] sm:min-h-0 items-center gap-2 transition-colors hover:text-primary"
              >
                <Phone class="h-4 w-4 flex-shrink-0" aria-hidden="true" /> {{ WA_DISPLAY_PHONE }}
              </a>
            </li>
            <li class="inline-flex min-h-[44px] sm:min-h-0 items-center gap-2">
              <MapPin class="h-4 w-4 flex-shrink-0" aria-hidden="true" /> Indonesia
            </li>
          </ul>
        </div>
      </div>

      <div class="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/20 pt-10 pb-24 md:flex-row md:gap-8 md:pb-10 md:pr-24">
        <p class="text-sm text-muted-foreground">
          © {{ year }} Ekalliptus Digital. {{ t('home.footer.rights') }}
        </p>
        <NuxtLink
          :to="lp('/order')"
          class="group inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-primary"
        >
          {{ t('home.cta.primary') }}
          <ArrowUpRight class="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </NuxtLink>
      </div>
    </div>
  </footer>
</template>
