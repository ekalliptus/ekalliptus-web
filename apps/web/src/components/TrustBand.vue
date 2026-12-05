<script setup lang="ts">
import { ref } from 'vue'
import { useScrollReveal } from '../composables/useScrollMotion'
import { useSiteLocale } from '../composables/useSiteLocale'

const { t } = useSiteLocale()
const sectionRef = ref<HTMLElement | null>(null)
useScrollReveal(sectionRef)

const tech = [
  'Astro',
  'React',
  'Next.js',
  'React Native',
  'Flutter',
  'TypeScript',
  'Node.js',
  'Tailwind CSS',
  'Figma',
  'Supabase',
  'Cloudflare',
]
</script>

<template>
  <section id="tech" ref="sectionRef" class="content-vis relative px-4 py-16 sm:py-20">
    <div class="mx-auto max-w-5xl">
      <div class="mx-auto mb-8 max-w-2xl text-center" data-reveal>
        <span class="text-xs font-semibold uppercase tracking-[0.35em] text-primary">
          {{ t('home.trust.eyebrow') }}
        </span>
        <h2 class="mt-3 text-2xl font-bold text-foreground sm:text-3xl">
          {{ t('home.trust.title') }}
        </h2>
        <p class="mt-3 text-sm text-muted-foreground sm:text-base">
          {{ t('home.trust.subtitle') }}
        </p>
      </div>

      <ul class="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3" data-reveal>
        <li
          v-for="name in tech"
          :key="name"
          class="glass-pill rounded-full px-4 py-2 text-sm font-medium text-foreground/75 transition hover:text-foreground"
        >
          {{ name }}
        </li>
      </ul>
    </div>
  </section>
</template>
