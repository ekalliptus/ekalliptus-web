<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { MessageCircle, X } from 'lucide-vue-next'
import { useConsultationModal } from '../composables/useConsultationModal'

const { open } = useConsultationModal()

const SESSION_KEY = 'ebot-greeting-seen'
const greetingVisible = ref(false)

let scrollHandled = false
let autoHideTimer: number | null = null
let fallbackTimer: number | null = null

function hideGreeting() {
  if (autoHideTimer !== null) {
    window.clearTimeout(autoHideTimer)
    autoHideTimer = null
  }
  greetingVisible.value = false
}

function showGreetingOnce() {
  if (scrollHandled) return
  scrollHandled = true
  try {
    if (sessionStorage.getItem(SESSION_KEY)) {
      greetingVisible.value = false
      return
    }
    sessionStorage.setItem(SESSION_KEY, '1')
  } catch {
    // Ignore storage failures in private browsing.
  }
  greetingVisible.value = true
  autoHideTimer = window.setTimeout(hideGreeting, 7000)
}

function openDialog() {
  if (fallbackTimer !== null) {
    window.clearTimeout(fallbackTimer)
    fallbackTimer = null
  }
  open('ai')
  hideGreeting()
}

onMounted(() => {
  window.addEventListener('scroll', showGreetingOnce, { once: true, passive: true })
  fallbackTimer = window.setTimeout(showGreetingOnce, 8000)
})

onUnmounted(() => {
  window.removeEventListener('scroll', showGreetingOnce)
  if (fallbackTimer !== null) {
    window.clearTimeout(fallbackTimer)
    fallbackTimer = null
  }
  if (autoHideTimer !== null) {
    window.clearTimeout(autoHideTimer)
    autoHideTimer = null
  }
})
</script>

<template>
  <div
    id="ebot-fab"
    class="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-3 safe-bottom"
    aria-live="polite"
  >
    <div
      id="ebot-greeting"
      :class="['ebot-greeting glass-panel rounded-2xl rounded-br-sm px-4 py-3 shadow-xl max-w-[270px]', greetingVisible ? 'ebot-show' : 'ebot-hidden']"
    >
      <button
        id="ebot-greeting-close"
        type="button"
        class="absolute -top-3 -right-3 flex h-11 w-11 items-center justify-center rounded-full cursor-interactive"
        aria-label="Tutup sapaan"
        @click="hideGreeting"
      >
        <span class="flex h-8 w-8 items-center justify-center rounded-full bg-card border border-border transition hover:bg-accent">
          <X class="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
        </span>
      </button>
      <p class="font-semibold text-primary mb-1 text-sm">Halo!</p>
      <p class="text-sm text-foreground/80 leading-relaxed">
        Ada yang bisa kami bantu? Konsultasi gratis seputar kebutuhan digital Anda.
      </p>
    </div>

    <button
      id="ebot-trigger"
      type="button"
      class="group relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 ring-4 ring-primary/15 transition-all duration-300 hover:scale-105 hover:bg-primary/90 active:scale-95 cursor-interactive"
      aria-label="Buka konsultasi WhatsApp"
      @click="openDialog"
    >
      <MessageCircle class="relative h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
      <span class="sr-only">WhatsApp</span>
    </button>
  </div>
</template>

<style scoped>
.ebot-greeting {
  position: relative;
  transform-origin: bottom right;
}
.ebot-greeting.ebot-hidden {
  display: none;
}
.ebot-greeting.ebot-show {
  display: block;
  animation: ebotSlideIn 0.4s ease-out;
}
@keyframes ebotSlideIn {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
@media (prefers-reduced-motion: reduce) {
  .ebot-greeting.ebot-show {
    animation: none;
  }
}
</style>
