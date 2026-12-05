<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArrowLeft, Building2, Calendar, Mail, Phone } from 'lucide-vue-next'
import { formatIDR } from '@ekalliptus/core'
import { useAsyncData, useRequestFetch, useRoute } from '#imports'

definePageMeta({ layout: 'admin' })

interface CustomerOrder {
  id: string
  service_type: string
  status: string
  created_at: string | null
  pricing?: {
    grand_total?: number | null
  } | null
}

interface CustomerPayment {
  id: string
  gateway: string
  amount: number
  status: string
  created_at: string | null
}

interface CustomerConsultation {
  id: string
  visitor_name: string | null
  status: string
  created_at: string | null
}

interface CustomerDetail {
  id: string
  whatsapp: string
  customer_name: string
  email: string | null
  company: string | null
  total_orders: number
  total_spent: number
  last_order_at: string | null
  primary_service: string | null
  orders: CustomerOrder[]
  payments: CustomerPayment[]
  consultations: CustomerConsultation[]
}

const route = useRoute()
const requestFetch = useRequestFetch()

const customerId = computed(() => String(route.params.id ?? ''))
const activeTab = ref<'orders' | 'payments' | 'consultations'>('orders')

const { data, pending, error, refresh } = await useAsyncData<{ customer: CustomerDetail | null }>(
  `admin-customer-detail-${customerId.value}`,
  () =>
    requestFetch<{ customer: CustomerDetail | null }>(
      `/api/admin/customers/${encodeURIComponent(customerId.value)}`,
    ),
  {
    watch: [customerId],
  },
)

const customer = computed(() => data.value?.customer ?? null)

const initials = computed(() => {
  const name = customer.value?.customer_name?.trim() || 'C'
  return name
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .slice(0, 2)
    .join('')
    .toUpperCase()
})

function formatDate(value: string | null) {
  if (!value) return '-'
  const d = new Date(value)
  return Number.isNaN(d.getTime())
    ? '-'
    : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}
</script>

<template>
  <div>
    <NuxtLink
      to="/admin/customers"
      class="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-4 transition"
    >
      <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
      Kembali ke pelanggan
    </NuxtLink>

    <div v-if="pending" class="glass-panel rounded-2xl p-6 text-sm text-muted-foreground">
      Memuat detail pelanggan...
    </div>

    <div v-else-if="error" class="glass-panel rounded-2xl p-6 space-y-3">
      <p class="text-sm text-destructive">Gagal memuat detail pelanggan.</p>
      <button
        type="button"
        class="inline-flex min-h-[44px] sm:min-h-0 items-center rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-accent/40 transition cursor-pointer"
        @click="refresh()"
      >
        Coba Lagi
      </button>
    </div>

    <div v-else-if="!customer" class="glass-panel rounded-2xl p-6 space-y-3">
      <p class="text-sm text-muted-foreground">Pelanggan tidak ditemukan.</p>
      <NuxtLink
        to="/admin/customers"
        class="inline-flex min-h-[44px] sm:min-h-0 items-center rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition"
      >
        Kembali ke daftar pelanggan
      </NuxtLink>
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
      <div class="space-y-4">
        <div class="glass-panel rounded-2xl p-6 text-center">
          <div class="mx-auto mb-3 h-16 w-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold">
            {{ initials }}
          </div>
          <h2 class="font-bold text-lg">{{ customer.customer_name }}</h2>
          <p v-if="customer.company" class="text-sm text-muted-foreground">{{ customer.company }}</p>
          <div class="mt-4 space-y-2 text-left text-sm">
            <div v-if="customer.email" class="flex items-center gap-2 text-muted-foreground min-w-0">
              <Mail class="h-4 w-4 shrink-0" aria-hidden="true" />
              <span class="truncate">{{ customer.email }}</span>
            </div>
            <div class="flex items-center gap-2 text-muted-foreground min-w-0">
              <Phone class="h-4 w-4 shrink-0" aria-hidden="true" />
              <span class="truncate">{{ customer.whatsapp }}</span>
            </div>
            <div v-if="customer.company" class="flex items-center gap-2 text-muted-foreground min-w-0">
              <Building2 class="h-4 w-4 shrink-0" aria-hidden="true" />
              <span class="truncate">{{ customer.company }}</span>
            </div>
            <div class="flex items-center gap-2 text-muted-foreground">
              <Calendar class="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Sejak {{ formatDate(customer.last_order_at) }}</span>
            </div>
          </div>
        </div>

        <div class="glass-panel rounded-2xl p-6">
          <h3 class="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Ringkasan</h3>
          <dl class="space-y-2 text-sm">
            <div class="flex justify-between gap-2">
              <dt class="text-muted-foreground">Total Order</dt>
              <dd class="font-bold tabular-nums">{{ customer.total_orders }}</dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-muted-foreground">Total Spend</dt>
              <dd class="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {{ formatIDR(customer.total_spent) }}
              </dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-muted-foreground">Konsultasi</dt>
              <dd class="font-bold tabular-nums">{{ customer.consultations.length }}</dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-muted-foreground">Layanan Utama</dt>
              <dd class="font-medium">{{ customer.primary_service || '-' }}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div class="glass-panel rounded-2xl p-6 min-w-0">
        <div class="flex gap-2 border-b border-border mb-4 overflow-x-auto" role="tablist">
          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'orders'"
            :class="[
              'min-h-[44px] sm:min-h-0 px-3 py-2 text-sm font-medium border-b-2 transition whitespace-nowrap cursor-pointer',
              activeTab === 'orders'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            ]"
            @click="activeTab = 'orders'"
          >
            Orders ({{ customer.orders.length }})
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'payments'"
            :class="[
              'min-h-[44px] sm:min-h-0 px-3 py-2 text-sm font-medium border-b-2 transition whitespace-nowrap cursor-pointer',
              activeTab === 'payments'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            ]"
            @click="activeTab = 'payments'"
          >
            Payments ({{ customer.payments.length }})
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'consultations'"
            :class="[
              'min-h-[44px] sm:min-h-0 px-3 py-2 text-sm font-medium border-b-2 transition whitespace-nowrap cursor-pointer',
              activeTab === 'consultations'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            ]"
            @click="activeTab = 'consultations'"
          >
            Consultations ({{ customer.consultations.length }})
          </button>
        </div>

        <div v-if="activeTab === 'orders'" role="tabpanel" class="space-y-1">
          <p v-if="customer.orders.length === 0" class="text-sm text-muted-foreground py-4">
            Belum ada order.
          </p>
          <div
            v-for="o in customer.orders"
            v-else
            :key="o.id"
            class="flex items-center justify-between gap-3 py-3 border-b border-border/40 text-sm"
          >
            <div class="min-w-0">
              <div class="font-mono text-xs text-muted-foreground">ORD-{{ o.id.slice(0, 8) }}</div>
              <div class="font-medium truncate">{{ o.service_type }}</div>
              <div class="text-xs text-muted-foreground">{{ formatDate(o.created_at) }}</div>
            </div>
            <div class="text-right shrink-0">
              <div class="font-bold tabular-nums">{{ formatIDR(Number(o.pricing?.grand_total ?? 0)) }}</div>
              <div class="text-xs text-muted-foreground">{{ o.status }}</div>
            </div>
          </div>
        </div>

        <div v-else-if="activeTab === 'payments'" role="tabpanel" class="space-y-1">
          <p v-if="customer.payments.length === 0" class="text-sm text-muted-foreground py-4">
            Belum ada pembayaran.
          </p>
          <div
            v-for="p in customer.payments"
            v-else
            :key="p.id"
            class="flex items-center justify-between gap-3 py-3 border-b border-border/40 text-sm"
          >
            <div class="min-w-0">
              <div class="font-medium truncate">{{ p.gateway }}</div>
              <div class="text-xs text-muted-foreground">{{ formatDate(p.created_at) }}</div>
            </div>
            <div class="text-right shrink-0">
              <div class="font-bold tabular-nums">{{ formatIDR(Number(p.amount)) }}</div>
              <div class="text-xs text-muted-foreground">{{ p.status }}</div>
            </div>
          </div>
        </div>

        <div v-else role="tabpanel" class="space-y-1">
          <p v-if="customer.consultations.length === 0" class="text-sm text-muted-foreground py-4">
            Belum ada konsultasi.
          </p>
          <div
            v-for="c in customer.consultations"
            v-else
            :key="c.id"
            class="py-3 border-b border-border/40 text-sm"
          >
            <div class="font-medium">{{ c.visitor_name ?? 'Konsultasi' }}</div>
            <div class="text-xs text-muted-foreground">
              {{ formatDate(c.created_at) }} · status {{ c.status }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
