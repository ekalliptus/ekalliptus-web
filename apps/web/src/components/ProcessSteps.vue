<script setup lang="ts">
import { computed, ref } from 'vue'
import { FileText, Hammer, MessagesSquare, PackageCheck } from 'lucide-vue-next'
import { useScrollReveal } from '../composables/useScrollMotion'
import { useSiteLocale } from '../composables/useSiteLocale'

const { t } = useSiteLocale()
const sectionRef = ref<HTMLElement | null>(null)
useScrollReveal(sectionRef)

const steps = computed(() => [
  { icon: FileText, title: t('home.process.step1Title'), desc: t('home.process.step1Desc') },
  { icon: MessagesSquare, title: t('home.process.step2Title'), desc: t('home.process.step2Desc') },
  { icon: Hammer, title: t('home.process.step3Title'), desc: t('home.process.step3Desc') },
  { icon: PackageCheck, title: t('home.process.step4Title'), desc: t('home.process.step4Desc') },
])
</script>

<template>
  <section id="process" ref="sectionRef" class="content-vis relative px-4 py-20 sm:py-24">
    <div class="mx-auto max-w-6xl">
      <div class="mx-auto mb-12 max-w-2xl text-center sm:mb-16" data-reveal>
        <span class="text-xs font-semibold uppercase tracking-[0.35em] text-primary">
          {{ t('home.process.eyebrow') }}
        </span>
        <h2 class="mt-3 text-3xl font-bold text-foreground sm:text-4xl">
          {{ t('home.process.title') }}
        </h2>
        <p class="mt-3 text-base text-muted-foreground sm:text-lg">
          {{ t('home.process.subtitle') }}
        </p>
      </div>

      <ol class="relative grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        <li
          v-for="(step, i) in steps"
          :key="i"
          class="relative"
          data-reveal
          :style="{ '--reveal-delay': `${i * 75}ms` }"
        >
          <div class="flex items-center gap-3 lg:flex-col lg:items-start">
            <div
              class="relative z-10 inline-flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-background ring-1 ring-border"
            >
              <div class="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                <component :is="step.icon" class="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <span
                class="bg-primary absolute -right-1 -top-1 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-primary-foreground"
              >
                {{ i + 1 }}
              </span>
            </div>
          </div>
          <h3 class="mt-4 text-base font-semibold text-foreground sm:text-lg">{{ step.title }}</h3>
          <p class="mt-1.5 text-sm leading-relaxed text-muted-foreground">{{ step.desc }}</p>
        </li>
      </ol>
    </div>
  </section>
</template>
