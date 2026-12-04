<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { Quote, Star } from 'lucide-vue-next'
import { useSiteLocale } from '../composables/useSiteLocale'
import { testimonials } from '../data/testimonials'

const { t } = useSiteLocale()

const sectionRef = ref<HTMLElement | null>(null)
let observer: IntersectionObserver | null = null

function initials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

onMounted(() => {
  const root = sectionRef.value
  if (!root || typeof IntersectionObserver === 'undefined') return
  const cards = root.querySelectorAll('.bento-reveal')
  if (!cards.length) return

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('opacity-0', 'translate-y-8')
          entry.target.classList.add('opacity-100', 'translate-y-0')
          observer?.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.2 },
  )
  cards.forEach((el) => observer?.observe(el))
})

onUnmounted(() => {
  observer?.disconnect()
  observer = null
})
</script>

<template>
  <section id="testimonials" ref="sectionRef" class="content-vis relative px-4 py-20 sm:py-24">
    <div class="mx-auto max-w-6xl">
      <div class="mx-auto mb-12 max-w-2xl text-center sm:mb-14">
        <span class="text-xs font-semibold uppercase tracking-[0.35em] text-primary">
          {{ t('home.testimonials.eyebrow') }}
        </span>
        <h2 class="mt-3 text-3xl font-bold text-foreground sm:text-4xl">
          {{ t('home.testimonials.title') }}
        </h2>
        <p class="mt-3 text-base text-muted-foreground sm:text-lg">
          {{ t('home.testimonials.subtitle') }}
        </p>
      </div>

      <div class="grid grid-cols-1 gap-5 md:grid-cols-3">
        <figure
          v-for="(item, i) in testimonials"
          :key="i"
          class="bento-reveal glass-card relative flex flex-col rounded-3xl p-6 opacity-0 translate-y-8 transition-all duration-500 sm:p-7"
          :style="{ transitionDelay: `${i * 90}ms` }"
        >
          <Quote class="h-8 w-8 text-primary/30" aria-hidden="true" />

          <div
            v-if="item.verified"
            class="mt-3 flex items-center gap-0.5"
            :aria-label="`Rating ${item.rating} dari 5`"
          >
            <Star
              v-for="s in 5"
              :key="s"
              :class="[
                'h-4 w-4',
                s - 1 < item.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30',
              ]"
              aria-hidden="true"
            />
          </div>

          <blockquote class="mt-3 flex-1 text-sm leading-relaxed text-foreground/85">
            "{{ item.quote }}"
          </blockquote>

          <figcaption class="mt-5 flex items-center gap-3 border-t border-border/30 pt-4">
            <div
              class="bg-primary inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white"
            >
              {{ initials(item.name) }}
            </div>
            <div class="min-w-0">
              <p class="truncate text-sm font-semibold text-foreground">{{ item.name }}</p>
              <p class="truncate text-xs text-muted-foreground">{{ item.role }}</p>
            </div>
            <span
              v-if="item.service"
              class="ml-auto rounded-full bg-primary/10 px-2.5 py-1 text-[0.65rem] font-semibold text-primary"
            >
              {{ item.service }}
            </span>
          </figcaption>
        </figure>
      </div>
    </div>
  </section>
</template>
