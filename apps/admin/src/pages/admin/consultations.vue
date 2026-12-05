<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { AlertCircle, MessageSquare, RefreshCw, Send } from 'lucide-vue-next'
import { definePageMeta, useAsyncData, useHead, useRequestFetch } from '#imports'

definePageMeta({
  layout: 'admin',
})

useHead({
  title: 'Live Chat | Ekalliptus Admin',
})

interface ConsultationMessage {
  id: string
  sender_type: 'visitor' | 'bot' | 'admin'
  sender_name: string | null
  content: string
  created_at: string
}

interface Consultation {
  id: string
  session_id: string | null
  visitor_name: string | null
  last_message: string | null
  last_message_at: string | null
  unread_count: number
  status: string
  messages: ConsultationMessage[]
}

interface ConsultationsResponse {
  consultations: Consultation[]
  needsMigration?: boolean
}

const requestFetch = useRequestFetch()

const { data, pending, error, refresh } = await useAsyncData<ConsultationsResponse>(
  'admin-consultations',
  () => requestFetch<ConsultationsResponse>('/api/admin/consultations'),
)

const consultations = computed(() => data.value?.consultations ?? [])
const needsMigration = computed(() => Boolean(data.value?.needsMigration))

const selectedId = ref('')
const replyText = ref('')
const sendingReply = ref(false)
const replyError = ref<string | null>(null)
const manualRefreshing = ref(false)
const messageListRef = ref<HTMLDivElement | null>(null)

watch(
  consultations,
  (list) => {
    if (list.length > 0 && !selectedId.value) {
      selectedId.value = list[0]!.id
    }
  },
  { immediate: true },
)

const selectedThread = computed(
  () => consultations.value.find((c) => c.id === selectedId.value) ?? null,
)

async function scrollToBottom() {
  await nextTick()
  if (messageListRef.value) {
    messageListRef.value.scrollTop = messageListRef.value.scrollHeight
  }
}

watch(
  [selectedId, () => selectedThread.value?.messages?.length ?? 0],
  () => {
    void scrollToBottom()
  },
  { flush: 'post' },
)

async function fetchLatestSilently() {
  try {
    const res = await fetch('/api/admin/consultations')
    if (!res.ok) return
    const nextData = (await res.json()) as ConsultationsResponse
    data.value = nextData
  } catch {
    // Keep existing list on transient poll failure.
  }
}

async function handleManualRefresh() {
  if (manualRefreshing.value) return
  manualRefreshing.value = true
  try {
    await refresh()
  } finally {
    manualRefreshing.value = false
  }
}

let pollTimer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  pollTimer = setInterval(() => {
    void fetchLatestSilently()
  }, 8000)
})

onUnmounted(() => {
  if (pollTimer !== null) {
    clearInterval(pollTimer)
    pollTimer = null
  }
})

function onReplyInput(event: Event) {
  replyText.value = (event.target as HTMLTextAreaElement).value
  if (replyError.value) replyError.value = null
}

async function handleReplySubmit() {
  const threadId = selectedId.value
  const content = replyText.value.trim()
  if (!threadId || !content || sendingReply.value) return

  sendingReply.value = true
  replyError.value = null
  replyText.value = ''

  try {
    const res = await fetch(`/api/admin/consultations/${encodeURIComponent(threadId)}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    })

    if (!res.ok) {
      const payload = (await res.json().catch(() => ({}))) as { error?: string }
      replyText.value = content
      replyError.value = payload.error || 'Gagal mengirim balasan.'
      return
    }

    await fetchLatestSilently()
  } catch {
    replyText.value = content
    replyError.value = 'Koneksi gagal saat mengirim balasan.'
  } finally {
    sendingReply.value = false
  }
}

function formatDate(date: string | null): string {
  if (!date) return 'Tidak ada pesan'
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return 'Tidak ada pesan'
  return d.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>

<template>
  <div class="space-y-4">
    <div
      v-if="needsMigration"
      role="status"
      class="glass-panel rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-700 dark:text-amber-300"
    >
      Tabel konsultasi belum dimigrasi sepenuhnya di database.
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6">
      <!-- Consultation list panel -->
      <section class="glass-panel rounded-2xl p-5 min-h-[520px] flex flex-col min-w-0">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h2 class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Percakapan
            </h2>
            <p class="text-xs text-muted-foreground/80">Handoff dari Pengunjung</p>
          </div>
          <button
            type="button"
            :disabled="manualRefreshing"
            class="h-11 w-11 rounded-lg glass-panel inline-flex items-center justify-center hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Muat ulang percakapan"
            @click="handleManualRefresh"
          >
            <RefreshCw
              class="h-4 w-4"
              :class="{ 'animate-spin': manualRefreshing }"
              aria-hidden="true"
            />
          </button>
        </div>

        <div class="space-y-3 flex-1 overflow-y-auto max-h-[500px] pr-1 custom-scrollbar">
          <div
            v-if="pending && consultations.length === 0"
            class="text-center py-12 text-sm text-muted-foreground"
            aria-busy="true"
          >
            Memuat chat...
          </div>

          <div
            v-else-if="error && consultations.length === 0"
            role="alert"
            class="py-12 text-center space-y-3"
          >
            <div class="inline-flex items-center gap-2 text-sm text-destructive">
              <AlertCircle class="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Gagal memuat percakapan.</span>
            </div>
            <div>
              <button
                type="button"
                class="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition cursor-pointer"
                @click="handleManualRefresh"
              >
                Coba Lagi
              </button>
            </div>
          </div>

          <div v-else-if="consultations.length === 0" class="py-16 text-center">
            <div
              class="mx-auto mb-4 h-14 w-14 rounded-full bg-accent/10 flex items-center justify-center"
            >
              <MessageSquare class="h-7 w-7 text-muted-foreground" aria-hidden="true" />
            </div>
            <p class="text-sm font-medium">Belum ada percakapan</p>
            <p class="text-xs text-muted-foreground mt-1">
              Pesan konsultasi pengunjung akan muncul di sini.
            </p>
          </div>

          <button
            v-for="c in consultations"
            v-else
            :key="c.id"
            type="button"
            class="w-full min-h-[44px] rounded-xl border p-3 text-left transition hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer block"
            :class="
              c.id === selectedId
                ? 'border-primary bg-primary/10'
                : 'border-border bg-card/50'
            "
            :aria-pressed="c.id === selectedId"
            @click="selectedId = c.id"
          >
            <div class="flex items-center justify-between gap-3">
              <p class="text-sm font-semibold truncate text-foreground">
                {{ c.visitor_name || 'Pengunjung' }}
              </p>
              <span
                class="rounded-full px-2 py-0.5 text-[11px] font-medium shrink-0 tabular-nums"
                :class="
                  c.unread_count > 0
                    ? 'bg-red-600 text-white font-semibold'
                    : 'bg-primary/10 text-primary'
                "
              >
                {{ c.unread_count > 0 ? String(c.unread_count) : c.status }}
              </span>
            </div>
            <p class="mt-2 line-clamp-2 text-xs text-muted-foreground">
              {{ c.last_message || 'Belum ada pesan' }}
            </p>
            <p class="mt-2 text-[11px] text-muted-foreground/80 tabular-nums">
              {{ formatDate(c.last_message_at) }}
            </p>
          </button>
        </div>
      </section>

      <!-- Message thread panel -->
      <section class="glass-panel rounded-2xl p-5 min-h-[520px] flex flex-col min-w-0">
        <div
          v-if="!selectedThread"
          class="flex flex-1 flex-col items-center justify-center text-center"
        >
          <div
            class="mb-4 h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center"
          >
            <MessageSquare class="h-8 w-8 text-primary" aria-hidden="true" />
          </div>
          <h2 class="text-lg font-semibold text-foreground">Pilih percakapan</h2>
          <p class="text-sm text-muted-foreground">
            Baca riwayat pesan dan kirim balasan di panel ini.
          </p>
        </div>

        <div v-else class="flex-1 flex flex-col min-h-0">
          <div class="border-b border-border pb-3 mb-3">
            <h2 class="text-base font-semibold text-foreground">
              {{ selectedThread.visitor_name || 'Pengunjung' }}
            </h2>
            <p class="text-xs text-muted-foreground tabular-nums">
              {{ selectedThread.session_id || 'No session' }} •
              {{ formatDate(selectedThread.last_message_at) }}
            </p>
          </div>

          <div
            ref="messageListRef"
            class="flex-1 min-h-[300px] max-h-[380px] overflow-y-auto space-y-3 pr-1 custom-scrollbar"
          >
            <div
              v-for="m in selectedThread.messages"
              :key="m.id"
              class="flex"
              :class="m.sender_type === 'admin' ? 'justify-end' : 'justify-start'"
            >
              <div
                class="max-w-[80%] rounded-2xl px-4 py-3"
                :class="
                  m.sender_type === 'admin'
                    ? 'rounded-tr-md bg-primary text-primary-foreground'
                    : 'rounded-tl-md border border-border bg-card text-foreground'
                "
              >
                <p
                  class="mb-1 text-[11px]"
                  :class="
                    m.sender_type === 'admin' ? 'opacity-80' : 'text-muted-foreground'
                  "
                >
                  {{ m.sender_name || m.sender_type }}
                </p>
                <p class="whitespace-pre-wrap text-sm leading-relaxed">{{ m.content }}</p>
              </div>
            </div>
          </div>

          <p
            v-if="replyError"
            role="alert"
            class="mt-3 flex items-center gap-1.5 text-xs text-destructive font-medium"
          >
            <AlertCircle class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{{ replyError }}</span>
          </p>

          <form class="mt-4 flex gap-2 border-t border-border pt-3" @submit.prevent="handleReplySubmit">
            <label for="consultation-reply" class="sr-only">Balasan admin</label>
            <textarea
              id="consultation-reply"
              rows="2"
              :value="replyText"
              :disabled="sendingReply"
              class="glass-input flex-1 resize-none rounded-lg px-3 py-2 text-sm bg-input border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:cursor-not-allowed disabled:opacity-60"
              placeholder="Tulis balasan..."
              @input="onReplyInput"
              @keydown.ctrl.enter.prevent="handleReplySubmit"
            />
            <button
              type="submit"
              :disabled="sendingReply || !replyText.trim()"
              class="h-11 w-11 rounded-lg bg-primary text-primary-foreground inline-flex items-center justify-center hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition cursor-pointer shrink-0 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Kirim balasan"
            >
              <Send class="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </section>
    </div>
  </div>
</template>
