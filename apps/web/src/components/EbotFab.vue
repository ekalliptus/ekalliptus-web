<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { MessageCircle, Sparkles, X } from 'lucide-vue-next'
import { useConsultationModal } from '../composables/useConsultationModal'
import { useSiteLocale } from '../composables/useSiteLocale'

const { isOpen, open } = useConsultationModal()
const { locale } = useSiteLocale()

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
    :class="[
      'fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-3 safe-bottom transition-all duration-200',
      isOpen ? 'opacity-0 scale-90 pointer-events-none' : 'opacity-100 scale-100',
    ]"
    aria-live="polite"
  >
    <div
      id="ebot-greeting"
      :class="[
        'ebot-greeting glass-panel rounded-2xl rounded-br-sm px-4 py-3.5 shadow-2xl max-w-[276px] cursor-pointer transition-colors hover:border-primary/40',
        greetingVisible ? 'ebot-show' : 'ebot-hidden',
      ]"
      @click="openDialog"
    >
      <button
        id="ebot-greeting-close"
        type="button"
        class="group absolute -top-3 -right-3 flex h-11 w-11 items-center justify-center rounded-full cursor-pointer"
        aria-label="Tutup sapaan"
        @click.stop="hideGreeting"
      >
        <span
          class="flex h-8 w-8 items-center justify-center rounded-full bg-card border border-border text-muted-foreground shadow-sm transition-colors duration-200 group-hover:bg-secondary group-hover:text-foreground"
        >
          <X class="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </button>
      <div class="mb-1.5 flex items-center gap-2">
        <span class="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
          <span class="h-2.5 w-2.5 rounded-full bg-emerald-500" />
        </span>
        <p class="font-semibold text-primary text-xs tracking-wide">eBot • Ekalliptus</p>
      </div>
      <p class="text-sm text-foreground/85 leading-relaxed">
        Ada yang bisa kami bantu? Konsultasi gratis seputar kebutuhan digital Anda.
      </p>
    </div>

    <button
      id="ebot-trigger"
      type="button"
      class="ebot-fab-btn group relative inline-flex h-14 w-14 sm:h-auto sm:w-auto sm:gap-3 sm:py-2.5 sm:pl-2.5 sm:pr-4 items-center justify-center rounded-full text-white cursor-pointer"
      aria-label="Buka konsultasi AI dan WhatsApp"
      @click="openDialog"
    >
      <span
        class="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25 transition-transform duration-300 group-hover:scale-105"
      >
        <MessageCircle class="h-5 w-5 text-white" aria-hidden="true" />
        <Sparkles
          class="absolute -top-0.5 -left-0.5 h-3.5 w-3.5 text-[#f4cd57] drop-shadow"
          aria-hidden="true"
        />
        <span class="ebot-online-dot" aria-hidden="true">
          <span class="ebot-online-ping" />
        </span>
      </span>

      <span class="hidden sm:flex flex-col items-start text-left pr-0.5 leading-tight">
        <span class="text-sm font-bold tracking-tight text-white">
          {{ locale === 'id' ? 'Konsultasi' : 'Consult' }}
        </span>
        <span class="text-[0.68rem] font-medium text-white/80">AI &amp; WhatsApp</span>
      </span>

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
  animation: ebotSlideIn 0.4s cubic-bezier(0.23, 1, 0.32, 1);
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

.ebot-fab-btn {
  position: relative;
  overflow: hidden;
  border: 2px solid #16324f;
  background: linear-gradient(135deg, #2e63ee 0%, #1d46bc 100%);
  box-shadow:
    3px 4px 0 #16324f,
    0 14px 28px -10px rgba(36, 85, 219, 0.55),
    inset 0 1px 0 rgba(255, 255, 255, 0.28);
  transition:
    transform 240ms cubic-bezier(0.23, 1, 0.32, 1),
    box-shadow 240ms cubic-bezier(0.23, 1, 0.32, 1),
    filter 180ms ease;
  animation: ebotFabFloat 4.6s ease-in-out infinite;
}
.ebot-fab-btn::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    110deg,
    transparent 20%,
    rgba(255, 255, 255, 0.24) 48%,
    transparent 76%
  );
  transform: translate3d(-120%, 0, 0);
  transition: transform 620ms cubic-bezier(0.23, 1, 0.32, 1);
  pointer-events: none;
}
.ebot-fab-btn:hover {
  animation-play-state: paused;
  transform: translate3d(0, -3px, 0) scale(1.03);
  box-shadow:
    5px 7px 0 #16324f,
    0 18px 34px -10px rgba(36, 85, 219, 0.65),
    inset 0 1px 0 rgba(255, 255, 255, 0.36);
}
.ebot-fab-btn:hover::after {
  transform: translate3d(120%, 0, 0);
}
.ebot-fab-btn:active {
  transform: scale(0.96);
}

:global(.dark) .ebot-fab-btn {
  border-color: #0a1524;
  background: linear-gradient(135deg, #3b72ff 0%, #2455db 100%);
  box-shadow:
    3px 4px 0 #07101b,
    0 14px 30px -8px rgba(59, 114, 255, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.32);
}
:global(.dark) .ebot-fab-btn:hover {
  box-shadow:
    5px 7px 0 #07101b,
    0 18px 36px -8px rgba(59, 114, 255, 0.58),
    inset 0 1px 0 rgba(255, 255, 255, 0.4);
}

.ebot-online-dot {
  position: absolute;
  right: -1px;
  bottom: -1px;
  width: 11px;
  height: 11px;
  border-radius: 9999px;
  background: #34d399;
  border: 2px solid #1d46bc;
}
.ebot-online-ping {
  position: absolute;
  inset: -2px;
  border-radius: 9999px;
  background: #34d399;
  opacity: 0.65;
  animation: ebotPing 2.4s cubic-bezier(0, 0, 0.2, 1) infinite;
}

@keyframes ebotFabFloat {
  0%, 100% {
    translate: 0 0;
  }
  50% {
    translate: 0 -4px;
  }
}
@keyframes ebotPing {
  0% {
    transform: scale(1);
    opacity: 0.65;
  }
  70%, 100% {
    transform: scale(2.1);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ebot-greeting.ebot-show {
    animation: none;
  }
  .ebot-fab-btn {
    animation: none;
  }
  .ebot-online-ping {
    animation: none;
    opacity: 0;
  }
}
</style>
