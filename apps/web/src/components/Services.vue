<script setup lang="ts">
import { ref } from 'vue'
import { ArrowUpRight } from 'lucide-vue-next'
import ServiceEmblem from './ServiceEmblem.vue'
import { useScrollReveal } from '../composables/useScrollMotion'
import { useSiteLocale } from '../composables/useSiteLocale'

const { t, lp } = useSiteLocale()
const sectionRef = ref<HTMLElement | null>(null)
useScrollReveal(sectionRef)

const services = [
  { key: 'websiteDevelopment', badgeClass: 'service-symbol--website', href: '/services/website' },
  { key: 'mobileAppDevelopment', badgeClass: 'service-symbol--mobile', href: '/services/mobile-app' },
  { key: 'websiteMaintenance', badgeClass: 'service-symbol--maintenance', href: '/services/maintenance' },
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
        <span class="service-symbol" :class="service.badgeClass">
          <ServiceEmblem :kind="service.key" />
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
