<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { Send, X } from 'lucide-vue-next'
import { useConsultationModal } from '../composables/useConsultationModal'
import { useSiteLocale } from '../composables/useSiteLocale'
import { formatChatResponse } from '../lib/chat-format'
import { buildWaConsultMessage, waConsultUrl, type WaConsultInput } from '../lib/wa-consult'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'admin'
  content: string
  showHandoffAction?: boolean
}

interface AdminReplyRecord {
  id: string | number
  content: string
  created_at?: string
}

const { locale, t } = useSiteLocale()
const { isOpen, activeTab, open, close } = useConsultationModal()

const visible = ref(false)
const panelShown = ref(false)

const aiReady = ref(false)
const assistantName = ref('eBot')
const greetingMessage = ref('')
const sendingAi = ref(false)
const aiInputText = ref('')
const messages = ref<ChatMessage[]>([])

const adminConnected = ref(false)
const connectingAdmin = ref(false)
const adminRepliesOffset = ref(0)
const seenAdminMessageIds = new Set<string>()

const waName = ref('')
const waNeed = ref<WaConsultInput['need']>('website')
const waMessage = ref('')
const waNameError = ref('')
const currentSource = ref('/')

const panelRef = ref<HTMLElement | null>(null)
const messagesRef = ref<HTMLElement | null>(null)
const aiInputRef = ref<HTMLInputElement | null>(null)
const tabAiRef = ref<HTMLButtonElement | null>(null)
const tabWaRef = ref<HTMLButtonElement | null>(null)
const waFormRef = ref<HTMLFormElement | null>(null)
const waNameRef = ref<HTMLInputElement | null>(null)

let configCheckedAt = 0
let previousFocus: HTMLElement | null = null
let closeTimer: number | null = null
let pollTimer: number | null = null
let msgSeq = 0

const effectiveMode = computed<'ai' | 'wa'>(() =>
  activeTab.value === 'ai' && aiReady.value ? 'ai' : 'wa',
)

const dialogTitle = computed(() =>
  effectiveMode.value === 'ai' ? assistantName.value : t('waForm.title'),
)

const dialogSubtitle = computed(() => {
  if (effectiveMode.value !== 'ai') return t('waForm.statusNote')
  if (adminConnected.value) return t('consultation.adminConnected')
  return t('consultation.statusOnline')
})

const resolvedGreeting = computed(() => greetingMessage.value || t('consultation.greeting'))

const waPreview = computed(() =>
  buildWaConsultMessage({
    name: waName.value || '...',
    need: waNeed.value,
    message: waMessage.value,
    source: currentSource.value,
  }),
)

const aiHistoryPayload = computed(() =>
  messages.value
    .filter((m): m is ChatMessage & { role: 'user' | 'assistant' } =>
      m.role === 'user' || m.role === 'assistant',
    )
    .slice(-10)
    .map((m) => ({ role: m.role, content: m.content })),
)

function nextMessageId(prefix: string): string {
  msgSeq += 1
  return `${prefix}-${Date.now()}-${msgSeq}`
}

async function scrollMessagesToBottom() {
  await nextTick()
  if (messagesRef.value) {
    messagesRef.value.scrollTop = messagesRef.value.scrollHeight
  }
}

function setMode(mode: 'ai' | 'wa') {
  activeTab.value = mode
}

function transferContextToWa() {
  const userMsgs = messages.value.filter((m) => m.role === 'user').map((m) => m.content)
  if (userMsgs.length > 0 && !waMessage.value.trim()) {
    waMessage.value = userMsgs.slice(-2).join(' | ').slice(0, 480)
  }
  setMode('wa')
  void nextTick(() => waNameRef.value?.focus())
}

async function refreshConsultConfig(switchToAiOnFirstLoad: boolean) {
  const now = Date.now()
  if (configCheckedAt > 0 && now - configCheckedAt < 15000) return
  configCheckedAt = now
  try {
    const res = await fetch('/api/consult', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return
    const cfg = (await res.json()) as {
      enabled?: boolean
      ready?: boolean
      assistant_name?: string
      greeting_message?: string
    }
    aiReady.value = Boolean(cfg.enabled && cfg.ready)
    assistantName.value =
      typeof cfg.assistant_name === 'string' && cfg.assistant_name.trim()
        ? cfg.assistant_name.trim()
        : 'eBot'
    if (typeof cfg.greeting_message === 'string' && cfg.greeting_message.trim()) {
      greetingMessage.value = cfg.greeting_message.trim()
    }
    if (aiReady.value) {
      if (switchToAiOnFirstLoad && messages.value.length === 0 && activeTab.value === 'ai') {
        setMode('ai')
        void nextTick(() => aiInputRef.value?.focus())
      }
    } else {
      setMode('wa')
    }
  } catch {
    aiReady.value = false
    setMode('wa')
  }
}

function stopAdminPolling() {
  if (pollTimer !== null) {
    window.clearInterval(pollTimer)
    pollTimer = null
  }
}

async function pollAdminReplies() {
  if (!adminConnected.value || !isOpen.value) return
  try {
    const res = await fetch('/api/consult/replies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ offset: adminRepliesOffset.value }),
    })
    if (!res.ok) return
    const data = (await res.json().catch(() => null)) as {
      messages?: AdminReplyRecord[]
      offset?: number
    } | null
    if (!data) return
    if (typeof data.offset === 'number' && data.offset >= adminRepliesOffset.value) {
      adminRepliesOffset.value = data.offset
    }
    const incoming = Array.isArray(data.messages) ? data.messages : []
    let added = false
    for (const item of incoming) {
      const key = String(item.id)
      if (seenAdminMessageIds.has(key) || !item.content) continue
      seenAdminMessageIds.add(key)
      messages.value.push({
        id: `admin-${key}`,
        role: 'admin',
        content: item.content,
      })
      added = true
    }
    if (added) {
      await scrollMessagesToBottom()
    }
  } catch {
    // Keep polling quietly on transient network hiccups.
  }
}

function startAdminPolling() {
  stopAdminPolling()
  if (!adminConnected.value || !isOpen.value) return
  void pollAdminReplies()
  pollTimer = window.setInterval(() => {
    void pollAdminReplies()
  }, 4000)
}

async function connectToAdmin(initialPrompt?: string) {
  if (connectingAdmin.value || adminConnected.value) return
  connectingAdmin.value = true
  const lastUserMessage = [...messages.value].reverse().find((m) => m.role === 'user')?.content
  const handoffMessage = (
    initialPrompt ||
    lastUserMessage ||
    'Halo Admin, saya ingin melanjutkan konsultasi secara langsung.'
  ).slice(0, 2000)

  try {
    const res = await fetch('/api/consult/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: handoffMessage,
        history: aiHistoryPayload.value,
        visitor_name: waName.value.trim() || undefined,
      }),
    })
    const data = (await res.json().catch(() => null)) as { success?: boolean } | null
    if (res.ok && data?.success) {
      adminConnected.value = true
      messages.value.push({
        id: nextMessageId('system-admin'),
        role: 'admin',
        content: t('consultation.adminConnected'),
      })
      startAdminPolling()
      await scrollMessagesToBottom()
      void nextTick(() => aiInputRef.value?.focus())
      return
    }
    messages.value.push({
      id: nextMessageId('admin-err'),
      role: 'assistant',
      content: t('consultation.errorReply'),
      showHandoffAction: true,
    })
    await scrollMessagesToBottom()
  } catch {
    messages.value.push({
      id: nextMessageId('admin-err'),
      role: 'assistant',
      content: t('consultation.errorReply'),
      showHandoffAction: true,
    })
    await scrollMessagesToBottom()
  } finally {
    connectingAdmin.value = false
  }
}

async function sendPrompt(rawText: string) {
  const clean = rawText.trim().slice(0, 500)
  if (!clean || sendingAi.value) return

  sendingAi.value = true
  aiInputText.value = ''

  messages.value.push({
    id: nextMessageId('user'),
    role: 'user',
    content: clean,
  })
  await scrollMessagesToBottom()

  if (adminConnected.value) {
    try {
      const res = await fetch('/api/consult/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          visitor_name: waName.value.trim() || undefined,
        }),
      })
      if (!res.ok) {
        messages.value.push({
          id: nextMessageId('send-err'),
          role: 'assistant',
          content: t('consultation.errorReply'),
          showHandoffAction: true,
        })
      }
    } catch {
      messages.value.push({
        id: nextMessageId('send-err'),
        role: 'assistant',
        content: t('consultation.errorReply'),
        showHandoffAction: true,
      })
    } finally {
      sendingAi.value = false
      await scrollMessagesToBottom()
      void nextTick(() => aiInputRef.value?.focus())
    }
    return
  }

  try {
    const res = await fetch('/api/consult', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: aiHistoryPayload.value,
        locale: locale.value,
      }),
    })
    const data = (await res.json().catch(() => null)) as {
      reply?: string
      handoff?: boolean
      disabled?: boolean
    } | null

    const replyText = data?.reply || t('consultation.errorReply')
    messages.value.push({
      id: nextMessageId('bot'),
      role: 'assistant',
      content: replyText,
      showHandoffAction: Boolean(data?.handoff || data?.disabled),
    })
  } catch {
    messages.value.push({
      id: nextMessageId('err'),
      role: 'assistant',
      content: t('consultation.errorReply'),
      showHandoffAction: true,
    })
  } finally {
    sendingAi.value = false
    await scrollMessagesToBottom()
    void nextTick(() => aiInputRef.value?.focus())
  }
}

function handleAiSubmit() {
  void sendPrompt(aiInputText.value)
}

function handleTabKeydown(event: KeyboardEvent) {
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
  event.preventDefault()
  const next = effectiveMode.value === 'ai' ? 'wa' : 'ai'
  setMode(next)
  void nextTick(() => {
    ;(next === 'ai' ? tabAiRef.value : tabWaRef.value)?.focus()
  })
}

function trackEvent(eventName: string, params?: Record<string, unknown>) {
  const w = window as unknown as { gtag?: (cmd: string, name: string, p: Record<string, unknown>) => void }
  if (typeof w.gtag === 'function') {
    w.gtag('event', eventName, params || {})
  }
}

function submitWaForm() {
  waNameError.value = ''
  const trimmedName = waName.value.trim()
  if (!trimmedName) {
    waNameError.value = t('order.validation.nameRequired')
    waFormRef.value?.reportValidity()
    waNameRef.value?.focus()
    return
  }
  if (waFormRef.value && !waFormRef.value.reportValidity()) return

  const url = waConsultUrl({
    name: trimmedName,
    need: waNeed.value,
    message: waMessage.value.trim(),
    source: currentSource.value,
  })
  trackEvent('whatsapp_click', { source: window.location.pathname })
  window.open(url, '_blank', 'noopener')
  close()
}

function onDocumentKeydown(event: KeyboardEvent) {
  if (!isOpen.value) return
  if (event.key === 'Escape') {
    close()
    return
  }
  if (event.key === 'Tab' && panelRef.value) {
    const controls = Array.from(
      panelRef.value.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
      ),
    ).filter((el) => el.getClientRects().length > 0)
    if (controls.length === 0) return
    const first = controls[0]
    const last = controls[controls.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    } else if (!panelRef.value.contains(document.activeElement)) {
      event.preventDefault()
      first.focus()
    }
  }
}

watch(isOpen, async (nowOpen) => {
  if (typeof window === 'undefined') return
  if (closeTimer !== null) {
    window.clearTimeout(closeTimer)
    closeTimer = null
  }
  if (nowOpen) {
    currentSource.value = window.location.host + window.location.pathname
    previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    visible.value = true
    document.body.style.overflow = 'hidden'
    await nextTick()
    requestAnimationFrame(() => {
      panelShown.value = true
    })
    if (aiReady.value && activeTab.value === 'ai') {
      aiInputRef.value?.focus()
    } else {
      waNameRef.value?.focus()
    }
    if (adminConnected.value) {
      startAdminPolling()
    }
    void refreshConsultConfig(true)
  } else {
    stopAdminPolling()
    panelShown.value = false
    document.body.style.overflow = ''
    previousFocus?.focus()
    previousFocus = null
    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      visible.value = false
    } else {
      closeTimer = window.setTimeout(() => {
        if (!isOpen.value) visible.value = false
        closeTimer = null
      }, 300)
    }
  }
})

function onDataConsultClick(event: Event) {
  event.preventDefault()
  open('ai')
}

onMounted(() => {
  currentSource.value = window.location.host + window.location.pathname
  document.addEventListener('keydown', onDocumentKeydown)

  const w = window as unknown as {
    consultDialog?: { open: () => void; close: () => void }
  }
  w.consultDialog = {
    open: () => open('ai'),
    close,
  }

  document.querySelectorAll('[data-consult-open]').forEach((btn) => {
    btn.addEventListener('click', onDataConsultClick)
  })
})

onUnmounted(() => {
  stopAdminPolling()
  if (closeTimer !== null) {
    window.clearTimeout(closeTimer)
    closeTimer = null
  }
  document.removeEventListener('keydown', onDocumentKeydown)
  document.querySelectorAll('[data-consult-open]').forEach((btn) => {
    btn.removeEventListener('click', onDataConsultClick)
  })
  if (isOpen.value) {
    document.body.style.overflow = ''
  }
})
</script>

<template>
  <div v-show="visible" id="consult-dialog" class="fixed inset-0 z-50">
    <div
      id="consult-backdrop"
      class="fixed inset-0 modal-backdrop transition-opacity duration-300"
      :class="panelShown ? 'opacity-100' : 'opacity-0'"
      @click="close"
    />

    <div class="fixed inset-0 flex items-end justify-end p-0 sm:p-0 pointer-events-none">
      <div
        id="consult-panel"
        ref="panelRef"
        role="dialog"
        aria-modal="true"
        aria-labelledby="consult-title"
        :class="[
          'pointer-events-auto relative w-full sm:w-[410px] flex flex-col bg-card border border-border rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden transition-transform duration-300 sm:mb-2 sm:mr-2 mb-safe max-h-[100dvh] sm:max-h-[min(640px,calc(100dvh-6.5rem))]',
          panelShown ? 'translate-y-0 opacity-100' : 'translate-y-full sm:translate-y-8 opacity-0',
        ]"
      >
        <div class="flex items-center justify-between p-4 border-b border-border bg-card">
          <div class="flex items-center gap-3 min-w-0">
            <div class="h-9 w-9 shrink-0 rounded-full bg-green-700/15 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="h-5 w-5 text-green-700 dark:text-green-400" aria-hidden="true">
                <path d="M12.04 2a9.9 9.9 0 0 0-8.51 14.94L2 22l5.2-1.5A9.9 9.9 0 1 0 12.04 2Zm5.8 14.04c-.24.68-1.4 1.3-1.96 1.35-.5.05-1.13.07-3.23-.9-2.7-1.24-4.4-4.02-4.54-4.21-.13-.19-1.07-1.47-1.07-2.8 0-1.34.7-2 .95-2.27.24-.27.52-.34.7-.34h.5c.16 0 .38-.06.59.45.24.57.81 1.99.88 2.13.07.14.12.31.02.5-.09.19-.14.31-.28.48-.14.17-.3.38-.42.5-.14.14-.29.3-.13.58.17.28.74 1.23 1.6 1.99 1.1.99 2.03 1.3 2.32 1.44.29.14.46.12.63-.07.17-.2.72-.85.91-1.14.19-.29.38-.24.64-.14.26.09 1.66.78 1.94.93.28.14.47.21.54.33.07.12.07.7-.17 1.38Z" />
              </svg>
            </div>
            <div class="min-w-0">
              <h3 id="consult-title" class="truncate text-sm font-semibold text-foreground">
                {{ dialogTitle }}
              </h3>
              <p id="consult-subtitle" class="truncate text-[0.7rem] text-muted-foreground">
                {{ dialogSubtitle }}
              </p>
            </div>
          </div>
          <button
            id="consult-close"
            type="button"
            class="h-10 w-10 shrink-0 rounded-full border border-transparent text-muted-foreground flex items-center justify-center transition-colors duration-200 hover:bg-secondary hover:border-border hover:text-foreground active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            aria-label="Close"
            @click="close"
          >
            <X class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div
          v-if="aiReady"
          id="consult-tabs"
          role="tablist"
          aria-label="Mode konsultasi"
          class="grid grid-cols-2 gap-1.5 border-b border-border bg-muted/40 p-2"
          @keydown="handleTabKeydown"
        >
          <button
            id="consult-tab-ai"
            ref="tabAiRef"
            type="button"
            role="tab"
            :aria-selected="effectiveMode === 'ai' ? 'true' : 'false'"
            aria-controls="consult-panel-ai"
            :class="[
              'min-h-[44px] cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
              effectiveMode === 'ai' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground',
            ]"
            @click="setMode('ai'); aiInputRef?.focus()"
          >
            {{ t('consultation.tabAi') }}
          </button>
          <button
            id="consult-tab-wa"
            ref="tabWaRef"
            type="button"
            role="tab"
            :aria-selected="effectiveMode === 'wa' ? 'true' : 'false'"
            aria-controls="consult-panel-wa"
            :class="[
              'min-h-[44px] cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
              effectiveMode === 'wa' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground',
            ]"
            @click="setMode('wa'); waNameRef?.focus()"
          >
            {{ t('consultation.tabWhatsapp') }}
          </button>
        </div>

        <div
          v-show="effectiveMode === 'ai'"
          id="consult-panel-ai"
          role="tabpanel"
          aria-labelledby="consult-tab-ai"
          class="flex flex-1 flex-col min-h-0 overflow-hidden"
        >
          <div
            id="consult-messages"
            ref="messagesRef"
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            class="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar min-h-[240px]"
          >
            <div class="flex justify-start">
              <div class="rounded-2xl rounded-tl-md border border-border bg-muted/40 px-4 py-3 max-w-[88%]">
                <p id="consult-greeting-text" class="text-sm text-foreground leading-relaxed">
                  {{ resolvedGreeting }}
                </p>
              </div>
            </div>

            <div id="consult-quick-actions" class="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                class="min-h-[44px] cursor-pointer rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-secondary hover:border-primary/40 hover:text-foreground"
                @click="sendPrompt('Berapa kisaran biaya dan estimasi pengerjaan pembuatan website di Ekalliptus?')"
              >
                {{ t('consultation.quickWebsite') }}
              </button>
              <button
                type="button"
                class="min-h-[44px] cursor-pointer rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-secondary hover:border-primary/40 hover:text-foreground"
                @click="sendPrompt('Saya tertarik membuat aplikasi mobile Android/iOS. Bagaimana alur dan estimasinya?')"
              >
                {{ t('consultation.quickMobile') }}
              </button>
              <button
                type="button"
                class="min-h-[44px] cursor-pointer rounded-xl border border-green-700/30 bg-green-700/10 px-3 py-1.5 text-xs font-semibold text-green-800 dark:text-green-300 transition hover:bg-green-700/20"
                @click="transferContextToWa"
              >
                {{ t('consultation.continueWa') }}
              </button>
            </div>

            <template v-for="msg in messages" :key="msg.id">
              <div v-if="msg.role === 'user'" class="flex justify-end">
                <div class="rounded-2xl rounded-tr-md bg-primary px-4 py-2.5 max-w-[85%] text-sm text-primary-foreground leading-relaxed">
                  {{ msg.content }}
                </div>
              </div>

              <div v-else class="flex flex-col items-start gap-2">
                <div
                  class="rounded-2xl rounded-tl-md border border-border bg-muted/40 px-4 py-3 max-w-[88%] text-sm text-foreground leading-relaxed"
                  v-html="formatChatResponse(msg.content)"
                />
                <div v-if="msg.showHandoffAction" class="flex flex-wrap gap-2">
                  <button
                    v-if="!adminConnected"
                    type="button"
                    :disabled="connectingAdmin"
                    class="min-h-[44px] cursor-pointer rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground transition hover:bg-secondary hover:border-primary/40 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                    @click="connectToAdmin()"
                  >
                    {{ connectingAdmin ? t('consultation.sending') : 'Chat Admin Live' }}
                  </button>
                  <button
                    type="button"
                    class="min-h-[44px] cursor-pointer rounded-xl bg-green-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-green-800"
                    @click="transferContextToWa"
                  >
                    {{ t('consultation.continueWa') }}
                  </button>
                </div>
              </div>
            </template>

            <div v-if="sendingAi" class="flex justify-start">
              <div class="rounded-2xl rounded-tl-md border border-border bg-muted/30 px-4 py-2.5 text-xs text-muted-foreground">
                {{ t('consultation.sending') }}
              </div>
            </div>
          </div>

          <div class="p-3 border-t border-border bg-card">
            <form id="consult-ai-form" class="flex gap-2" @submit.prevent="handleAiSubmit">
              <label for="consult-ai-input" class="sr-only">{{ t('consultation.placeholder') }}</label>
              <input
                id="consult-ai-input"
                ref="aiInputRef"
                :value="aiInputText"
                type="text"
                autocomplete="off"
                maxlength="500"
                :placeholder="t('consultation.placeholder')"
                class="flex-1 min-w-0 min-h-[44px] glass-input rounded-xl px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary"
                @input="aiInputText = ($event.target as HTMLInputElement).value"
              />
              <button
                id="consult-ai-send"
                type="submit"
                :disabled="sendingAi"
                class="h-11 w-11 rounded-xl bg-primary flex items-center justify-center text-primary-foreground transition hover:bg-primary/90 active:scale-[0.95] cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                aria-label="Kirim pesan ke AI"
              >
                <Send class="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
            <p class="mt-1.5 text-[0.65rem] text-center text-muted-foreground">
              {{ t('consultation.disclaimer') }}
            </p>
          </div>
        </div>

        <div
          v-show="effectiveMode === 'wa'"
          id="consult-panel-wa"
          role="tabpanel"
          aria-labelledby="consult-tab-wa"
          class="flex flex-1 flex-col min-h-0 overflow-hidden"
        >
          <form
            id="wa-form"
            ref="waFormRef"
            class="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar"
            novalidate
            @submit.prevent="submitWaForm"
          >
            <div>
              <label for="wa-name" class="mb-1 block text-xs font-medium text-muted-foreground">
                {{ t('waForm.name') }}
              </label>
              <input
                id="wa-name"
                ref="waNameRef"
                :value="waName"
                type="text"
                required
                maxlength="60"
                autocomplete="name"
                :placeholder="t('waForm.namePlaceholder')"
                :aria-invalid="waNameError ? 'true' : undefined"
                class="w-full min-h-[44px] glass-input rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary"
                @input="waName = ($event.target as HTMLInputElement).value; waNameError = ''"
              />
              <p v-if="waNameError" class="mt-1 text-xs text-destructive" role="alert">
                {{ waNameError }}
              </p>
            </div>

            <div>
              <label for="wa-need" class="mb-1 block text-xs font-medium text-muted-foreground">
                {{ t('waForm.need') }}
              </label>
              <select
                id="wa-need"
                :value="waNeed"
                class="w-full min-h-[44px] glass-input rounded-xl px-4 py-2.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                @change="waNeed = ($event.target as HTMLSelectElement).value as WaConsultInput['need']"
              >
                <option value="website">{{ t('waForm.needWebsite') }}</option>
                <option value="mobile">{{ t('waForm.needMobile') }}</option>
                <option value="maintenance">{{ t('waForm.needMaintenance') }}</option>
                <option value="other">{{ t('waForm.needOther') }}</option>
              </select>
            </div>

            <div>
              <label for="wa-message" class="mb-1 block text-xs font-medium text-muted-foreground">
                {{ t('waForm.message') }}
              </label>
              <textarea
                id="wa-message"
                :value="waMessage"
                rows="3"
                maxlength="500"
                :placeholder="t('waForm.messagePlaceholder')"
                class="w-full glass-input rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none resize-none focus-visible:ring-2 focus-visible:ring-primary"
                @input="waMessage = ($event.target as HTMLTextAreaElement).value"
              />
            </div>

            <div>
              <p id="wa-preview-label" class="mb-1 block text-xs font-medium text-muted-foreground">
                {{ t('waForm.previewLabel') }}
              </p>
              <div class="flex justify-end" aria-hidden="true">
                <div class="rounded-2xl rounded-tr-md bg-green-700/10 border border-green-700/25 px-4 py-3 max-w-[90%]">
                  <p id="wa-preview" class="text-sm text-foreground leading-relaxed whitespace-pre-line">
                    {{ waPreview }}
                  </p>
                </div>
              </div>
            </div>
          </form>

          <div class="p-3 border-t border-border bg-card">
            <button
              id="wa-submit"
              type="button"
              class="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-800 active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
              @click="submitWaForm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="h-4 w-4 shrink-0" aria-hidden="true">
                <path d="M12.04 2a9.9 9.9 0 0 0-8.51 14.94L2 22l5.2-1.5A9.9 9.9 0 1 0 12.04 2Zm5.8 14.04c-.24.68-1.4 1.3-1.96 1.35-.5.05-1.13.07-3.23-.9-2.7-1.24-4.4-4.02-4.54-4.21-.13-.19-1.07-1.47-1.07-2.8 0-1.34.7-2 .95-2.27.24-.27.52-.34.7-.34h.5c.16 0 .38-.06.59.45.24.57.81 1.99.88 2.13.07.14.12.31.02.5-.09.19-.14.31-.28.48-.14.17-.3.38-.42.5-.14.14-.29.3-.13.58.17.28.74 1.23 1.6 1.99 1.1.99 2.03 1.3 2.32 1.44.29.14.46.12.63-.07.17-.2.72-.85.91-1.14.19-.29.38-.24.64-.14.26.09 1.66.78 1.94.93.28.14.47.21.54.33.07.12.07.7-.17 1.38Z" />
              </svg>
              <span>{{ t('waForm.submit') }}</span>
            </button>

            <p class="mt-2 text-[0.65rem] text-center text-muted-foreground">
              {{ t('waForm.privacyNote') }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@media (prefers-reduced-motion: reduce) {
  #consult-dialog *,
  #consult-dialog *::before,
  #consult-dialog *::after {
    animation: none !important;
    transition: none !important;
  }
}
</style>
