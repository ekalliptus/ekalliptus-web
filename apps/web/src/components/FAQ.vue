<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArrowRight, ChevronDown } from 'lucide-vue-next'
import { useScrollReveal } from '../composables/useScrollMotion'
import { useSiteLocale } from '../composables/useSiteLocale'

const { t, lp } = useSiteLocale()
const sectionRef = ref<HTMLElement | null>(null)
useScrollReveal(sectionRef)

const FAQ_COUNT = 8

const faqItems = computed(() => {
  const items: Array<{ question: string; answer: string }> = []
  for (let i = 0; i < FAQ_COUNT; i++) {
    const question = t(`faq.items[${i}].question`)
    const answer = t(`faq.items[${i}].answer`)
    if (question && !question.includes('faq.items[')) {
      items.push({ question, answer })
    }
  }
  return items
})

const openMap = ref<Record<number, boolean>>({ 0: true })

function isOpen(index: number): boolean {
  return Boolean(openMap.value[index])
}

function toggleItem(index: number) {
  openMap.value[index] = !openMap.value[index]
}
</script>

<template>
  <section id="faq" ref="sectionRef" class="content-vis relative px-4 py-24">
    <div class="relative z-10 mx-auto max-w-3xl">
      <div class="mx-auto mb-12 text-center" data-reveal>
        <div
          class="inline-flex items-center gap-2 rounded-full bg-card/20 px-5 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.6em] text-muted-foreground mb-6"
        >
          <span>{{ t('faq.pill') }}</span>
        </div>
        <h2 class="text-3xl font-semibold text-foreground md:text-4xl">
          {{ t('faq.title') }}
        </h2>
      </div>

      <div id="faq-accordion" class="space-y-4">
        <div
          v-for="(item, index) in faqItems"
          :key="index"
          class="glass-panel rounded-2xl overflow-hidden"
          data-faq-item
          data-reveal
          :style="{ '--reveal-delay': `${Math.min(index, 4) * 50}ms` }"
        >
          <button
            type="button"
            :aria-expanded="isOpen(index) ? 'true' : 'false'"
            :aria-controls="`faq-content-${index}`"
            class="faq-toggle flex w-full items-center justify-between px-5 sm:px-6 py-4 text-left cursor-interactive min-h-[44px]"
            @click="toggleItem(index)"
          >
            <span class="font-medium text-foreground pr-4 text-sm sm:text-base">
              {{ item.question }}
            </span>
            <ChevronDown
              class="h-5 w-5 text-muted-foreground transition-transform duration-300 flex-shrink-0"
              aria-hidden="true"
              :style="isOpen(index) ? { transform: 'rotate(180deg)' } : undefined"
            />
          </button>

          <div
            :id="`faq-content-${index}`"
            class="faq-content faq-grid-panel"
            :class="{ 'is-open': isOpen(index) }"
          >
            <div class="faq-grid-inner">
              <p class="text-muted-foreground text-sm leading-relaxed">
                {{ item.answer }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div class="mt-10 sm:mt-12 text-center">
        <p class="text-muted-foreground mb-4">
          {{ t('contactCTA.title') }}
        </p>
        <NuxtLink
          :to="lp('/order')"
          class="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 font-semibold text-primary-foreground transition hover:bg-primary/90 active:bg-primary/80 cursor-interactive min-h-[44px]"
        >
          {{ t('footer.contact') }}
          <ArrowRight class="h-4 w-4" aria-hidden="true" />
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
