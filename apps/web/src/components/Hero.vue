<script setup lang="ts">
import { ref } from 'vue'
import { ArrowUpRight, Globe, ShieldCheck, Smartphone } from 'lucide-vue-next'
import { useHeroMotion } from '../composables/useScrollMotion'
import { useSiteLocale } from '../composables/useSiteLocale'

const { t, lp } = useSiteLocale()
const heroRef = ref<HTMLElement | null>(null)
useHeroMotion(heroRef)
</script>

<template>
  <section id="home" ref="heroRef" class="studio-hero scroll-mt-24">
    <div class="hero-copy">
      <p class="hero-location">Ekalliptus Digital / Indonesia</p>
      <h1>
        {{ t('home.hero.titleLead') }} {{ t('home.hero.titleAccent') }} {{ t('home.hero.titleTail') }}
      </h1>
      <p class="hero-description">{{ t('home.hero.subtitle') }}</p>
      <div class="hero-actions">
        <NuxtLink :to="lp('/order')" data-track="order" class="studio-button">
          {{ t('home.hero.ctaPrimary') }}
          <ArrowUpRight aria-hidden="true" :size="20" />
        </NuxtLink>
        <a href="#services" class="studio-link">{{ t('home.hero.ctaSecondary') }}</a>
      </div>
    </div>

    <div class="studio-composition">
      <div class="composition-caption">{{ t('home.hero.badge') }}</div>

      <NuxtLink :to="lp('/services/website')" class="web-object hero-obj-1">
        <div class="object-toolbar">
          <span></span><span></span><span></span>
          <Globe :size="18" aria-hidden="true" />
        </div>
        <div class="object-content">
          <img
            src="/logo_mobile.webp"
            alt="Ekalliptus Digital"
            width="200"
            height="133"
            class="object-brand"
            fetchpriority="high"
            decoding="async"
          />
          <div class="object-shapes" aria-hidden="true"><i></i><i></i><i></i></div>
          <strong>{{ t('services.cards.websiteDevelopment.title') }}</strong>
          <ArrowUpRight aria-hidden="true" />
        </div>
      </NuxtLink>

      <NuxtLink :to="lp('/services/mobile-app')" class="mobile-object hero-obj-2">
        <span class="phone-speaker" aria-hidden="true"></span>
        <Smartphone :size="30" aria-hidden="true" />
        <strong>{{ t('services.cards.mobileAppDevelopment.title') }}</strong>
        <span class="phone-tiles" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        <ArrowUpRight aria-hidden="true" />
      </NuxtLink>

      <NuxtLink :to="lp('/services/maintenance')" class="maintenance-object hero-obj-3">
        <ShieldCheck :size="24" aria-hidden="true" />
        <span>{{ t('services.cards.websiteMaintenance.title') }}</span>
        <ArrowUpRight :size="18" aria-hidden="true" />
      </NuxtLink>
    </div>
  </section>
</template>
