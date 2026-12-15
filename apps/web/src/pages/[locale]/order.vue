<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import Navigation from '~/components/Navigation.vue'
import { useSiteLocale } from '~/composables/useSiteLocale'
import { useSiteSeo } from '~/composables/useSiteSeo'
import { waLink } from '~/lib/constants'
import {
  isValidWhatsapp,
  normalizeWhatsapp,
  orderAttempt,
  orderOpensWhatsApp,
  orderWhatsAppMessage,
  type OrderAttempt,
} from '~/utils/whatsapp'

const { t } = useSiteLocale()

useSiteSeo({
  title: () => `${t('order.title')} | Ekalliptus Digital`,
  description: () => t('order.subtitle'),
})

type ServiceKey = 'web' | 'mobile' | 'maintenance'

const SERVICE_CARDS: Array<{ key: ServiceKey; labelKey: string }> = [
  { key: 'web', labelKey: 'order.serviceCards.web.title' },
  { key: 'mobile', labelKey: 'order.serviceCards.mobile.title' },
  { key: 'maintenance', labelKey: 'order.serviceCards.maintenance.title' },
]

const selectedService = ref<ServiceKey | ''>('')
const customerName = ref('')
const whatsapp = ref('')
const description = ref('')
const currentStep = ref(1)
const isSubmitting = ref(false)

const nameError = ref<string | null>(null)
const waError = ref<string | null>(null)
const descError = ref<string | null>(null)

const firstServiceBtnRef = ref<HTMLButtonElement | null>(null)
const nameInputRef = ref<HTMLInputElement | null>(null)
const waInputRef = ref<HTMLInputElement | null>(null)
const descInputRef = ref<HTMLTextAreaElement | null>(null)
const formRootRef = ref<HTMLElement | null>(null)

// Toast dialog state
const toastOpen = ref(false)
const toastEnter = ref(false)
const toastLeave = ref(false)
const toastType = ref<'error' | 'success'>('error')
const toastTitle = ref('Perhatian')
const toastMsg = ref('')
const toastElRef = ref<HTMLElement | null>(null)
const toastBackdropRef = ref<HTMLElement | null>(null)

let toastDismissTimer: ReturnType<typeof setTimeout> | null = null
let redirectTimer: ReturnType<typeof setTimeout> | null = null
let previousFocusedEl: HTMLElement | null = null
let revealObserver: IntersectionObserver | null = null
let lastAttempt: OrderAttempt | null = null
// Longer than the server's 15s wait on the ERP API, so its own 503 normally arrives first.
const ORDER_TIMEOUT_MS = 20_000

function selectService(service: ServiceKey) {
  selectedService.value = service
  currentStep.value = 2
}

function setFirstServiceRef(el: unknown, index: number) {
  if (index === 0 && el instanceof HTMLButtonElement) {
    firstServiceBtnRef.value = el
  }
}

async function showToast(opts: { type: 'error' | 'success'; title: string; message: string }) {
  if (toastDismissTimer) {
    clearTimeout(toastDismissTimer)
    toastDismissTimer = null
  }
  previousFocusedEl =
    document.activeElement instanceof HTMLElement ? document.activeElement : null
  toastLeave.value = false
  toastEnter.value = false
  toastType.value = opts.type
  toastTitle.value = opts.title
  toastMsg.value = opts.message
  toastOpen.value = true

  await nextTick()
  if (toastElRef.value) {
    void toastElRef.value.offsetWidth
    toastEnter.value = true
    toastElRef.value.focus({ preventScroll: true })
  }
}

function hideToast() {
  if (!toastOpen.value) return
  toastOpen.value = false
  toastEnter.value = false
  toastLeave.value = true
  toastDismissTimer = setTimeout(() => {
    toastLeave.value = false
    toastDismissTimer = null
  }, 220)
  previousFocusedEl?.focus({ preventScroll: true })
}

function onBackdropClick(e: MouseEvent) {
  if (e.target === toastBackdropRef.value) {
    hideToast()
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && toastOpen.value) {
    hideToast()
  }
}

function validateName(): boolean {
  const ok = customerName.value.trim().length >= 2
  nameError.value = ok ? null : 'Nama minimal 2 karakter.'
  return ok
}

function validateWhatsapp(): boolean {
  const v = whatsapp.value.trim()
  if (!v) {
    waError.value = 'Nomor WhatsApp wajib diisi.'
    return false
  }
  const ok = isValidWhatsapp(v)
  waError.value = ok ? null : 'Masukkan nomor WhatsApp yang valid (9-15 digit).'
  return ok
}

function validateDescription(): boolean {
  const ok = description.value.trim().length >= 10
  descError.value = ok
    ? null
    : 'Deskripsi minimal 10 karakter agar kami memahami kebutuhan Anda.'
  return ok
}

function onBlurName() {
  if (customerName.value.trim()) validateName()
}
function onInputName() {
  if (nameError.value) validateName()
}

function onBlurWhatsapp() {
  if (whatsapp.value.trim()) validateWhatsapp()
}
function onInputWhatsapp() {
  if (waError.value) validateWhatsapp()
}

function onBlurDescription() {
  if (description.value.trim()) validateDescription()
}
function onInputDescription() {
  if (descError.value) validateDescription()
}

function sendOrderToWhatsApp(orderId?: string) {
  const message = orderWhatsAppMessage(
    {
      serviceType: selectedService.value,
      customerName: customerName.value.trim(),
      whatsapp: whatsapp.value.trim(),
      description: description.value.trim(),
    },
    orderId,
  )

  void showToast({
    type: 'success',
    title: orderId ? 'Order berhasil dibuat!' : 'Lanjutkan order di WhatsApp',
    message: 'Anda akan diarahkan ke WhatsApp untuk konfirmasi...',
  })

  redirectTimer = setTimeout(() => {
    window.location.href = waLink(message)
  }, 900)
}

async function handleSubmit() {
  if (isSubmitting.value) return

  const nameOk = validateName()
  const waOk = validateWhatsapp()
  const descOk = validateDescription()

  if (!selectedService.value) {
    void showToast({
      type: 'error',
      title: 'Layanan belum dipilih',
      message: 'Silakan pilih jenis layanan di bagian atas form terlebih dahulu.',
    })
    firstServiceBtnRef.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return
  }

  if (!nameOk || !waOk || !descOk) {
    const firstInvalid = !nameOk
      ? nameInputRef.value
      : !waOk
        ? waInputRef.value
        : descInputRef.value
    void showToast({
      type: 'error',
      title: 'Form belum lengkap',
      message: 'Beberapa kolom masih perlu diperbaiki. Periksa kolom yang ditandai merah.',
    })
    firstInvalid?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    firstInvalid?.focus({ preventScroll: true })
    return
  }

  currentStep.value = 3
  isSubmitting.value = true

  const order = {
    serviceType: selectedService.value,
    customerName: customerName.value.trim(),
    whatsapp: normalizeWhatsapp(whatsapp.value),
    description: description.value.trim(),
  }
  lastAttempt = orderAttempt(order, lastAttempt, () => globalThis.crypto?.randomUUID?.())
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), ORDER_TIMEOUT_MS)

  try {
    const response = await fetch('/api/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_type: order.serviceType,
        customer_name: order.customerName,
        whatsapp: order.whatsapp,
        description: order.description,
        request_id: lastAttempt.requestId,
      }),
      signal: controller.signal,
    })

    if (!orderOpensWhatsApp(response.status)) {
      const err = (await response.json().catch(() => ({ error: 'Unknown error' }))) as {
        error?: string
      }
      void showToast({
        type: 'error',
        title: response.status === 429 ? 'Terlalu sering mengirim' : 'Gagal membuat order',
        message: err.error || 'Silakan coba lagi beberapa saat.',
      })
      currentStep.value = 2
      return
    }

    const result = response.ok
      ? ((await response.json().catch(() => null)) as { data?: { orderId?: string } } | null)
      : null
    sendOrderToWhatsApp(result?.data?.orderId)
  } catch (error) {
    // The server could not be reached or took too long; the order still goes to the shop on WhatsApp.
    console.error('Order error:', error)
    sendOrderToWhatsApp()
  } finally {
    clearTimeout(timeout)
    isSubmitting.value = false
  }
}

onMounted(() => {
  document.addEventListener('keydown', onKeydown)

  const root = formRootRef.value ?? document
  const revealEls = root.querySelectorAll('.reveal')
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (!prefersReduced && 'IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (en.isIntersecting) {
            en.target.classList.add('reveal-in')
            revealObserver?.unobserve(en.target)
          }
        }
      },
      { threshold: 0.15 },
    )
    revealEls.forEach((el) => revealObserver?.observe(el))
  } else {
    revealEls.forEach((el) => el.classList.add('reveal-in'))
  }
})

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown)
  revealObserver?.disconnect()
  revealObserver = null
  if (toastDismissTimer) {
    clearTimeout(toastDismissTimer)
    toastDismissTimer = null
  }
  if (redirectTimer) {
    clearTimeout(redirectTimer)
    redirectTimer = null
  }
})
</script>

<template>
  <div>
    <Navigation />

    <main
      id="main-content"
      ref="formRootRef"
      class="relative z-0 flex min-h-screen flex-col pt-20 sm:pt-16 md:pt-20"
    >
      <div class="container mx-auto px-4 py-8 sm:py-12 max-w-4xl">
        <div class="glass-panel rounded-2xl sm:rounded-3xl p-5 sm:p-8">
          <div class="text-center mb-6 sm:mb-8 reveal">
            <h1 class="text-2xl sm:text-3xl font-bold text-foreground mb-3 sm:mb-4">
              {{ t('order.title') }}
            </h1>
            <p class="text-muted-foreground text-sm sm:text-base">{{ t('order.subtitle') }}</p>
          </div>

          <div class="flex items-center justify-center gap-2 mb-8 reveal" aria-hidden="true">
            <span
              v-for="step in [1, 2, 3]"
              :key="step"
              class="contents"
            >
              <span
                class="step-dot h-2.5 w-2.5 rounded-full bg-foreground/20"
                :class="{ active: step <= currentStep }"
                :data-step="step"
              />
              <span v-if="step < 3" class="h-px w-8 bg-foreground/15" />
            </span>
          </div>

          <form id="order-form" class="space-y-6" novalidate @submit.prevent="handleSubmit">
            <div class="reveal">
              <label class="block text-sm font-medium text-foreground mb-2">
                {{ t('order.selectService') }}
              </label>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                <button
                  v-for="(card, idx) in SERVICE_CARDS"
                  :key="card.key"
                  :ref="(el) => setFirstServiceRef(el, idx)"
                  type="button"
                  :data-service="card.key"
                  :aria-pressed="selectedService === card.key ? 'true' : 'false'"
                  class="service-btn glass-panel rounded-xl p-3 sm:p-4 text-center transition hover:scale-105 active:scale-[0.98] min-h-[44px]"
                  :class="{ selected: selectedService === card.key }"
                  @click="selectService(card.key)"
                >
                  <span class="block font-medium text-sm sm:text-base">
                    {{ t(card.labelKey) }}
                  </span>
                </button>
              </div>
              <input id="selected-service" type="hidden" name="service" :value="selectedService" />
            </div>

            <div class="reveal">
              <label for="order-name" class="block text-sm font-medium text-foreground mb-2">
                {{ t('order.name') }} *
              </label>
              <input
                id="order-name"
                ref="nameInputRef"
                :value="customerName"
                type="text"
                name="name"
                required
                minlength="2"
                autocomplete="name"
                :placeholder="t('order.namePlaceholder')"
                :aria-invalid="nameError ? 'true' : 'false'"
                :aria-describedby="nameError ? 'error-name' : undefined"
                class="w-full glass-input rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                :class="{ 'field-error': Boolean(nameError) }"
                @blur="onBlurName"
                @input="customerName = ($event.target as HTMLInputElement).value; onInputName()"
              />
              <p
                id="error-name"
                class="error-msg"
                :class="{ show: Boolean(nameError) }"
                aria-live="polite"
              >
                {{ nameError || '' }}
              </p>
            </div>

            <div class="reveal">
              <label for="order-whatsapp" class="block text-sm font-medium text-foreground mb-2">
                {{ t('order.phone') }} *
              </label>
              <input
                id="order-whatsapp"
                ref="waInputRef"
                :value="whatsapp"
                type="tel"
                name="whatsapp"
                required
                autocomplete="tel"
                inputmode="tel"
                :placeholder="t('order.phonePlaceholder')"
                :aria-invalid="waError ? 'true' : 'false'"
                :aria-describedby="waError ? 'error-whatsapp' : undefined"
                class="w-full glass-input rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                :class="{ 'field-error': Boolean(waError) }"
                @blur="onBlurWhatsapp"
                @input="whatsapp = ($event.target as HTMLInputElement).value; onInputWhatsapp()"
              />
              <p
                id="error-whatsapp"
                class="error-msg"
                :class="{ show: Boolean(waError) }"
                aria-live="polite"
              >
                {{ waError || '' }}
              </p>
            </div>

            <div class="reveal">
              <label for="order-description" class="block text-sm font-medium text-foreground mb-2">
                {{ t('order.projectDescription') }} *
              </label>
              <textarea
                id="order-description"
                ref="descInputRef"
                :value="description"
                name="description"
                required
                minlength="10"
                rows="4"
                :placeholder="t('order.descriptionPlaceholder')"
                :aria-invalid="descError ? 'true' : 'false'"
                :aria-describedby="descError ? 'error-description' : undefined"
                class="w-full glass-input rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                :class="{ 'field-error': Boolean(descError) }"
                @blur="onBlurDescription"
                @input="description = ($event.target as HTMLTextAreaElement).value; onInputDescription()"
              />
              <p
                id="error-description"
                class="error-msg"
                :class="{ show: Boolean(descError) }"
                aria-live="polite"
              >
                {{ descError || '' }}
              </p>
            </div>

            <button
              id="submit-btn"
              type="submit"
              :disabled="isSubmitting"
              :aria-busy="isSubmitting ? 'true' : undefined"
              class="reveal w-full flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3.5 sm:py-4 font-semibold text-primary-foreground transition hover:bg-primary/90 active:bg-primary/80 min-h-[44px]"
              :class="{ 'async-pending': isSubmitting }"
            >
              <template v-if="isSubmitting">Menyimpan permintaan...</template>
              <template v-else>
                {{ t('order.submit') }}
                <ArrowRight class="h-5 w-5" aria-hidden="true" />
              </template>
            </button>
          </form>
        </div>
      </div>

      <div
        id="order-toast-backdrop"
        ref="toastBackdropRef"
        class="toast-backdrop"
        :class="{ open: toastOpen }"
        :aria-hidden="!toastOpen ? 'true' : 'false'"
        @click="onBackdropClick"
      >
        <div
          id="order-toast"
          ref="toastElRef"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="order-toast-title"
          aria-describedby="order-toast-msg"
          tabindex="-1"
          class="glass-panel rounded-2xl mx-4 max-w-sm w-full p-5 shadow-2xl outline-none"
          :class="{
            success: toastType === 'success',
            'toast-enter': toastEnter,
            'toast-leave': toastLeave,
          }"
        >
          <div class="flex items-start gap-3">
            <div
              id="order-toast-icon"
              class="flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center"
              :class="
                toastType === 'success'
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : 'bg-destructive/15 text-destructive'
              "
            >
              <svg
                v-show="toastType === 'error'"
                id="toast-icon-error"
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" x2="12" y1="8" y2="12" />
                <line x1="12" x2="12.01" y1="16" y2="16" />
              </svg>
              <svg
                v-show="toastType === 'success'"
                id="toast-icon-success"
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <div class="min-w-0 flex-1">
              <p id="order-toast-title" class="font-semibold text-foreground text-sm">
                {{ toastTitle }}
              </p>
              <p
                id="order-toast-msg"
                class="text-muted-foreground text-sm mt-1 leading-relaxed break-words"
              >
                {{ toastMsg }}
              </p>
            </div>
          </div>
          <button
            id="order-toast-close"
            type="button"
            class="mt-4 w-full rounded-lg border border-border bg-card/40 px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-card/60 min-h-[44px]"
            @click="hideToast"
          >
            OK, Saya Mengerti
          </button>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.service-btn.selected {
  border-color: hsl(var(--primary) / 0.6) !important;
  box-shadow:
    0 8px 32px hsl(var(--glass-shadow)),
    0 0 0 1px hsl(var(--primary) / 0.6),
    0 0 16px hsl(var(--primary) / 0.12),
    inset 0 1px 0 hsl(0 0% 100% / 0.1) !important;
}
.step-dot {
  transition:
    background-color 0.3s ease,
    transform 0.3s ease;
}
.step-dot.active {
  background: hsl(var(--primary));
  transform: scale(1.15);
}

.toast-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  background: hsl(var(--background) / 0.7);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.25s ease;
}
.toast-backdrop.open {
  opacity: 1;
  pointer-events: auto;
}
.toast-enter {
  animation: toastIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
.toast-leave {
  animation: toastOut 0.2s ease both;
}
@keyframes toastIn {
  from {
    opacity: 0;
    transform: translateY(24px) scale(0.92);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
@keyframes toastOut {
  from {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  to {
    opacity: 0;
    transform: translateY(16px) scale(0.95);
  }
}
@media (prefers-reduced-motion: reduce) {
  .toast-enter,
  .toast-leave {
    animation-duration: 0.01ms !important;
  }
  .toast-backdrop {
    transition-duration: 0.01ms !important;
  }
}

.field-error {
  border-color: hsl(var(--destructive)) !important;
}
.field-error:focus {
  --tw-ring-color: hsl(var(--destructive) / 0.5);
}
.error-msg {
  display: none;
  margin-top: 0.4rem;
  font-size: 0.8rem;
  color: hsl(var(--destructive));
}
.error-msg.show {
  display: block;
  animation: errSlide 0.25s ease both;
}
@keyframes errSlide {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
#order-toast.success #toast-icon-success {
  animation: pulsePop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
@keyframes pulsePop {
  0% {
    transform: scale(0);
  }
  70% {
    transform: scale(1.15);
  }
  100% {
    transform: scale(1);
  }
}
</style>
