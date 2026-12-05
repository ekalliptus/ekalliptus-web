<script setup lang="ts">
import { ref } from 'vue'
import { Mail, MessageCircle, Navigation, Phone } from 'lucide-vue-next'
import { useScrollReveal } from '../composables/useScrollMotion'
import { useSiteLocale } from '../composables/useSiteLocale'
import { BUSINESS_EMAIL, waLink } from '../lib/constants'

const { t } = useSiteLocale()
const sectionRef = ref<HTMLElement | null>(null)
useScrollReveal(sectionRef)
</script>

<template>
  <section id="contact" ref="sectionRef" class="content-vis relative px-4 py-24">
    <div class="relative z-10 mx-auto max-w-4xl">
      <div
        class="glass-panel neon-border rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 text-center"
        data-reveal
      >
        <div
          class="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 sm:px-5 py-2 text-[0.6rem] sm:text-[0.65rem] font-semibold uppercase tracking-[0.5em] sm:tracking-[0.6em] text-primary mb-4 sm:mb-6"
        >
          <MessageCircle class="h-4 w-4" aria-hidden="true" />
          <span>{{ t('contactCTA.title') }}</span>
        </div>

        <h2 class="text-2xl sm:text-3xl font-semibold text-foreground md:text-4xl mb-4">
          {{ t('contactCTA.title') }}
        </h2>

        <p class="text-muted-foreground mb-6 sm:mb-8 max-w-2xl mx-auto text-sm sm:text-base">
          {{ t('contactCTA.description') }}
        </p>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-10">
          <a
            :href="waLink()"
            target="_blank"
            rel="noopener noreferrer"
            class="glass-panel rounded-2xl p-5 sm:p-6 hover:bg-card/30 transition-all cursor-interactive group active:scale-[0.99]"
          >
            <div
              class="h-11 w-11 sm:h-12 sm:w-12 rounded-xl bg-green-500/20 flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-110 transition-transform"
            >
              <Phone class="h-5 w-5 sm:h-6 sm:w-6 text-green-500" aria-hidden="true" />
            </div>
            <h3 class="font-semibold text-foreground mb-1 text-sm sm:text-base">WhatsApp</h3>
            <p class="text-xs sm:text-sm text-muted-foreground">{{ t('contactCTA.contact.phone') }}</p>
          </a>

          <a
            :href="`mailto:${BUSINESS_EMAIL}`"
            class="glass-panel rounded-2xl p-5 sm:p-6 hover:bg-card/30 transition-all cursor-interactive group active:scale-[0.99]"
          >
            <div
              class="h-11 w-11 sm:h-12 sm:w-12 rounded-xl bg-primary/20 flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-110 transition-transform"
            >
              <Mail class="h-5 w-5 sm:h-6 sm:w-6 text-primary" aria-hidden="true" />
            </div>
            <h3 class="font-semibold text-foreground mb-1 text-sm sm:text-base">Email</h3>
            <p class="text-xs sm:text-sm text-muted-foreground break-all">{{ BUSINESS_EMAIL }}</p>
          </a>

          <div class="glass-panel rounded-2xl p-5 sm:p-6">
            <div
              class="h-11 w-11 sm:h-12 sm:w-12 rounded-xl bg-green-500/20 flex items-center justify-center mx-auto mb-3 sm:mb-4"
            >
              <Navigation class="h-5 w-5 sm:h-6 sm:w-6 text-green-500" aria-hidden="true" />
            </div>
            <h3 class="font-semibold text-foreground mb-1 text-sm sm:text-base">Lokasi</h3>
            <p class="text-xs sm:text-sm text-muted-foreground">Indonesia</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
