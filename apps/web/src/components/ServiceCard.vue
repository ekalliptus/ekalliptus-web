<script setup lang="ts">
import { computed, type Component } from 'vue'
import {
  ArrowRight,
  Check,
  Globe,
  Monitor,
  Palette,
  PenTool,
  Smartphone,
  Video,
  Wrench,
} from 'lucide-vue-next'
import { useSiteLocale } from '../composables/useSiteLocale'

interface Props {
  icon: string
  title: string
  description: string
  features?: string[]
  category?: string
  delay?: number
  href?: string
  cta?: string
}

const props = withDefaults(defineProps<Props>(), {
  features: () => [],
  delay: 0,
  href: '/order',
  cta: 'Selengkapnya',
})

const { lp } = useSiteLocale()

const iconMap: Record<string, Component> = {
  Globe,
  Smartphone,
  Palette,
  Video,
  Monitor,
  Wrench,
  PenTool,
}

const iconComponent = computed<Component>(() => iconMap[props.icon] || Globe)
const isExternal = computed(() => props.href.startsWith('http') || props.href.startsWith('mailto:'))
const resolvedHref = computed(() =>
  isExternal.value || props.href.startsWith('#') ? props.href : lp(props.href),
)
</script>

<template>
  <NuxtLink
    :to="resolvedHref"
    class="bento-reveal group glass-card relative flex flex-col overflow-hidden rounded-3xl p-6 opacity-0 translate-y-8 transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5 active:scale-[0.99] sm:p-7 cursor-interactive"
    :style="{ transitionDelay: `${delay}ms` }"
  >
    <div
      class="bg-primary pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-20"
    />

    <div class="relative z-10 flex items-center justify-between">
      <div
        class="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/20 transition-transform group-hover:scale-110 sm:h-14 sm:w-14"
      >
        <component :is="iconComponent" class="h-6 w-6 text-primary sm:h-7 sm:w-7" aria-hidden="true" />
      </div>
      <span
        v-if="category"
        class="rounded-full bg-card/40 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground"
      >
        {{ category }}
      </span>
    </div>

    <h3 class="relative z-10 mb-2 mt-4 text-lg font-semibold text-foreground sm:text-xl">
      {{ title }}
    </h3>

    <p class="relative z-10 mb-4 text-sm leading-relaxed text-muted-foreground">
      {{ description }}
    </p>

    <ul v-if="features.length > 0" class="relative z-10 mb-5 space-y-2">
      <li
        v-for="(feature, idx) in features.slice(0, 3)"
        :key="idx"
        class="flex items-start gap-2 text-sm text-muted-foreground"
      >
        <Check class="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" aria-hidden="true" />
        <span>{{ feature }}</span>
      </li>
    </ul>

    <span
      class="relative z-10 mt-auto inline-flex items-center gap-2 text-sm font-medium text-primary transition-all group-hover:gap-3"
    >
      {{ cta }}
      <ArrowRight class="h-4 w-4" aria-hidden="true" />
    </span>
  </NuxtLink>
</template>
