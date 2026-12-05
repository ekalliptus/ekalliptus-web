<script setup lang="ts">
import { ref } from 'vue'
import { ArrowUpRight, Globe, ShieldCheck, Smartphone } from 'lucide-vue-next'
import { useScrollReveal } from '../composables/useScrollMotion'
import { useSiteLocale } from '../composables/useSiteLocale'

const { t, lp } = useSiteLocale()
const sectionRef = ref<HTMLElement | null>(null)
useScrollReveal(sectionRef)

const services = [
  { key: 'websiteDevelopment', icon: Globe, href: '/services/website' },
  { key: 'mobileAppDevelopment', icon: Smartphone, href: '/services/mobile-app' },
  { key: 'websiteMaintenance', icon: ShieldCheck, href: '/services/maintenance' },
] as const

const featureIndices = [0, 1, 2, 3] as const
</script>

<template>
  <section id="services" ref="sectionRef" class="studio-services content-vis scroll-mt-24">
    <div class="services-heading" data-reveal>
      <h2>{{ t('home.services.title') }}</h2>
      <p>{{ t('home.services.subtitle') }}</p>
    </div>
    <div class="service-rows">
      <NuxtLink
        v-for="(service, idx) in services"
        :key="service.key"
        :to="lp(service.href)"
        class="service-row"
        data-reveal
        :style="{ '--reveal-delay': `${idx * 70}ms` }"
      >
        <span class="service-symbol">
          <component :is="service.icon" :size="30" aria-hidden="true" />
        </span>
        <h3>{{ t(`services.cards.${service.key}.title`) }}</h3>
        <div>
          <p>{{ t(`services.cards.${service.key}.description`) }}</p>
          <ul>
            <li v-for="i in featureIndices" :key="i">
              {{ t(`services.cards.${service.key}.features[${i}]`) }}
            </li>
          </ul>
        </div>
        <ArrowUpRight class="service-arrow" aria-hidden="true" />
      </NuxtLink>
    </div>
  </section>
</template>
