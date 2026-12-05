<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { AlertCircle, ArrowLeft, CheckCircle2, Phone, RefreshCw } from 'lucide-vue-next'
import { definePageMeta, useAsyncData, useHead, useRequestFetch, useRoute } from '#imports'

definePageMeta({
  layout: 'admin',
})

interface OrderDetail {
  id: string
  customer_name: string | null
  whatsapp: string | null
  service_type: string | null
  status: string
  created_at: string | null
  description: string | null
  scope?: { description?: string | null } | null
}

const SERVICE_LABEL: Record<string, string> = {
  website: 'Website Development',
  mobile: 'Mobile App Development',
  service_device: 'Maintenance Server & Web',
  wordpress: 'Website',
  editing: 'Other',
}

const route = useRoute()
const requestFetch = useRequestFetch()

const orderId = computed(() => String(route.params.id ?? ''))

useHead({
  title: () =>
    orderId.value ? `ORD-${orderId.value.slice(0, 8)} | Ekalliptus Admin` : 'Detail Order | Ekalliptus Admin',
})

const { data, pending, error, refresh } = await useAsyncData<{ order: OrderDetail | null }>(
  () => `admin-order-${orderId.value}`,
  () =>
    requestFetch<{ order: OrderDetail | null }>(
      `/api/admin/orders/${encodeURIComponent(orderId.value)}`,
    ),
  { watch: [orderId] },
)

const order = computed(() => data.value?.order ?? null)

const selectedStatus = ref('new')
watch(
  () => order.value?.status,
  (nextStatus) => {
    if (nextStatus) {
      selectedStatus.value = nextStatus
    }
  },
  { immediate: true },
)

const updating = ref(false)
const updateSuccess = ref(false)
const updateError = ref<string | null>(null)

const waLink = computed(() => {
  const wa = order.value?.whatsapp
  return wa ? `https://wa.me/${wa.replace(/\D/g, '')}` : '#'
})

function formatCreatedAt(createdAt: string | null): string {
  if (!createdAt) return '-'
  const d = new Date(createdAt)
  if (Number.isNaN(d.getTime())) return '-'
  return d.toLocaleString('id-ID')
}

function onStatusChange(event: Event) {
  selectedStatus.value = (event.target as HTMLSelectElement).value
  updateSuccess.value = false
  updateError.value = null
}

async function handleStatusSubmit() {
  if (!orderId.value || updating.value) return

  updating.value = true
  updateSuccess.value = false
  updateError.value = null

  try {
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId.value)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: selectedStatus.value }),
    })

    const payload = (await res.json().catch(() => ({}))) as {
      success?: boolean
      error?: string
    }

    if (!res.ok || !payload.success) {
      updateError.value = payload.error || 'Gagal memperbarui status.'
      return
    }

    updateSuccess.value = true
    await refresh()
  } catch {
    updateError.value = 'Terjadi kesalahan sistem.'
  } finally {
    updating.value = false
  }
}
</script>

<template>
  <div>
    <NuxtLink
      to="/admin/orders"
      class="inline-flex min-h-[44px] items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded transition"
    >
      <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
      Kembali ke orders
    </NuxtLink>

    <div
      v-if="pending && !data"
      class="glass-panel rounded-2xl p-5 py-12 text-center text-sm text-muted-foreground"
      aria-busy="true"
    >
      Memuat detail order...
    </div>

    <div
      v-else-if="error && !data"
      role="alert"
      class="glass-panel rounded-2xl p-6 flex flex-col items-center text-center gap-3"
    >
      <div class="flex items-center gap-2 text-sm text-destructive">
        <AlertCircle class="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Gagal memuat detail order.</span>
      </div>
      <button
        type="button"
        class="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition cursor-pointer"
        @click="refresh()"
      >
        <RefreshCw class="h-3.5 w-3.5" aria-hidden="true" />
        Coba Lagi
      </button>
    </div>

    <div
      v-else-if="!order"
      class="glass-panel rounded-2xl p-5 py-12 text-center text-destructive text-sm"
    >
      Order tidak ditemukan.
    </div>

    <template v-else>
      <div class="glass-panel rounded-2xl p-5">
        <div class="flex flex-wrap items-start justify-between gap-3 mb-5">
          <div>
            <h2 class="font-mono text-sm text-muted-foreground tabular-nums">
              ORD-{{ order.id.slice(0, 8) }}
            </h2>
            <h1 class="text-xl font-bold tracking-tight mt-0.5">
              {{ order.customer_name || 'N/A' }}
            </h1>
          </div>

          <a
            v-if="order.whatsapp"
            :href="waLink"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-green-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition cursor-pointer"
          >
            <Phone class="h-3.5 w-3.5" aria-hidden="true" />
            WhatsApp
          </a>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="rounded-lg border border-border bg-card/40 px-4 py-3">
            <p class="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">
              Layanan
            </p>
            <p class="mt-1 text-sm font-medium">
              {{ (order.service_type && SERVICE_LABEL[order.service_type]) || order.service_type || 'N/A' }}
            </p>
          </div>

          <div class="rounded-lg border border-border bg-card/40 px-4 py-3">
            <p class="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">
              Status
            </p>
            <div class="mt-1">
              <StatusBadge :status="order.status" />
            </div>
          </div>

          <div class="rounded-lg border border-border bg-card/40 px-4 py-3">
            <p class="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">
              WhatsApp
            </p>
            <p class="mt-1 text-sm font-medium tabular-nums">{{ order.whatsapp || '-' }}</p>
          </div>

          <div class="rounded-lg border border-border bg-card/40 px-4 py-3">
            <p class="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">
              Dibuat
            </p>
            <p class="mt-1 text-sm font-medium tabular-nums">
              {{ formatCreatedAt(order.created_at) }}
            </p>
          </div>
        </div>

        <div class="rounded-lg border border-border bg-card/40 px-4 py-3 mt-3">
          <p class="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold mb-1">
            Deskripsi Project
          </p>
          <p class="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
            {{ order.description || order.scope?.description || 'Tidak ada deskripsi' }}
          </p>
        </div>
      </div>

      <div class="glass-panel rounded-2xl p-5 mt-4">
        <h2 class="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">
          Update Status
        </h2>

        <form class="flex gap-2 items-center flex-wrap" @submit.prevent="handleStatusSubmit">
          <label for="order-status-select" class="sr-only">Status Order</label>
          <select
            id="order-status-select"
            name="status"
            :value="selectedStatus"
            :disabled="updating"
            class="min-h-[44px] rounded-lg border border-border bg-input px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:cursor-not-allowed disabled:opacity-60"
            @change="onStatusChange"
          >
            <option value="new">Baru</option>
            <option value="contacted">Dihubungi</option>
            <option value="in_progress">Dikerjakan</option>
            <option value="done">Selesai</option>
            <option value="cancelled">Dibatalkan</option>
          </select>

          <button
            type="submit"
            :disabled="updating"
            class="min-h-[44px] rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
          >
            {{ updating ? 'Menyimpan...' : 'Update' }}
          </button>
        </form>

        <p
          v-if="updateSuccess"
          role="status"
          class="mt-2.5 inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium"
        >
          <CheckCircle2 class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Status berhasil diperbarui
        </p>
        <p
          v-if="updateError"
          role="alert"
          class="mt-2.5 inline-flex items-center gap-1.5 text-xs text-destructive font-medium"
        >
          <AlertCircle class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Gagal: {{ updateError }}
        </p>
      </div>
    </template>
  </div>
</template>
