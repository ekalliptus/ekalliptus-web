<script setup lang="ts">
import { computed, ref } from 'vue'
import TechMark, { type TechMarkId } from './TechMark.vue'
import { useScrollReveal } from '../composables/useScrollMotion'
import { useSiteLocale } from '../composables/useSiteLocale'

type TechCategory = 'all' | 'frontend' | 'mobile' | 'backend'

interface TechItem {
  id: TechMarkId
  name: string
  role: string
  category: Exclude<TechCategory, 'all'>
  accent: string
}

const { locale, t } = useSiteLocale()
const sectionRef = ref<HTMLElement | null>(null)
useScrollReveal(sectionRef)

const activeCategory = ref<TechCategory>('all')

const categories = computed(() => [
  { id: 'all' as const, label: locale.value === 'id' ? 'Semua' : 'All' },
  { id: 'frontend' as const, label: 'Frontend' },
  { id: 'mobile' as const, label: 'Mobile' },
  { id: 'backend' as const, label: 'Backend & Cloud' },
])

const techItems: TechItem[] = [
  { id: 'nuxt', name: 'Nuxt & Vue', role: 'Web Framework', category: 'frontend', accent: '#00dc82' },
  { id: 'astro', name: 'Astro', role: 'Content & SSR', category: 'frontend', accent: '#ff5d01' },
  { id: 'react', name: 'React', role: 'UI Library', category: 'frontend', accent: '#38bdf8' },
  { id: 'nextjs', name: 'Next.js', role: 'Full-Stack Web', category: 'frontend', accent: '#64748b' },
  { id: 'typescript', name: 'TypeScript', role: 'Type Safety', category: 'frontend', accent: '#3178c6' },
  { id: 'tailwind', name: 'Tailwind CSS', role: 'Design System', category: 'frontend', accent: '#06b6d4' },
  { id: 'flutter', name: 'Flutter', role: 'Cross-Platform', category: 'mobile', accent: '#42a5f5' },
  { id: 'react-native', name: 'React Native', role: 'Mobile Native', category: 'mobile', accent: '#0ea5e9' },
  { id: 'nodejs', name: 'Node.js', role: 'API Runtime', category: 'backend', accent: '#5fa04e' },
  { id: 'supabase', name: 'Supabase', role: 'Postgres & Auth', category: 'backend', accent: '#3ecf8e' },
  { id: 'cloudflare', name: 'Cloudflare', role: 'Edge & Workers', category: 'backend', accent: '#f38020' },
  { id: 'figma', name: 'Figma', role: 'UI/UX Craft', category: 'frontend', accent: '#a259ff' },
]

const visibleItems = computed(() =>
  activeCategory.value === 'all'
    ? techItems
    : techItems.filter((item) => item.category === activeCategory.value),
)
</script>

<template>
  <section id="tech" ref="sectionRef" class="tech-band content-vis relative px-4 py-16 sm:px-6 sm:py-24">
    <div class="mx-auto max-w-5xl">
      <div class="mx-auto max-w-2xl text-center" data-reveal>
        <span
          class="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-semibold tracking-wide text-primary shadow-sm"
        >
          <span class="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
          {{ t('home.trust.eyebrow') }}
        </span>
        <h2 class="mt-4 text-2xl font-bold text-foreground sm:text-4xl">
          {{ t('home.trust.title') }}
        </h2>
        <p class="mt-3 text-sm text-muted-foreground sm:text-base">
          {{ t('home.trust.subtitle') }}
        </p>

        <div
          role="group"
          aria-label="Filter teknologi"
          class="mt-7 flex flex-wrap items-center justify-center gap-2"
        >
          <button
            v-for="cat in categories"
            :key="cat.id"
            type="button"
            class="tech-filter-btn"
            :aria-pressed="activeCategory === cat.id"
            @click="activeCategory = cat.id"
          >
            {{ cat.label }}
          </button>
        </div>
      </div>

      <ul class="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4" data-reveal>
        <li
          v-for="item in visibleItems"
          :key="item.id"
          class="tech-card flex items-center gap-3.5"
          :style="{ '--tech-accent': item.accent }"
        >
          <span class="tech-icon-box text-foreground">
            <TechMark :name="item.id" />
          </span>
          <div class="min-w-0">
            <p class="truncate text-sm font-bold text-foreground">{{ item.name }}</p>
            <p class="truncate text-xs text-muted-foreground">{{ item.role }}</p>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>
