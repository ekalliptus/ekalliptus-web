<script setup lang="ts">
import { computed } from 'vue'
import { LEAD_STAGE_LABELS, LEAD_STAGE_ORDER } from '@ekalliptus/core'
import {
  AlertCircle,
  ArrowUpRight,
  MessageSquare,
  Package,
  RefreshCw,
  ShoppingCart,
  TrendingUp,
  Users,
} from 'lucide-vue-next'
import { definePageMeta, useAsyncData, useHead, useRequestFetch } from '#imports'

definePageMeta({
  layout: 'admin',
})

useHead({
  title: 'Dashboard | Ekalliptus Admin',
})

interface DashboardOrder {
  id: string
  customer_name: string
  whatsapp: string
  service_type: string
  status: string
  created_at: string
}

interface DashboardResponse {
  stats: {
    newOrders: string
    activeChats: string
    openLeads: string
    conversionRate: string
  }
  series: Array<{ day: string; value: number }>
  recentOrders: DashboardOrder[]
  leadCounts: Record<string, number>
  today: string
}

const SERVICE_LABEL: Record<string, string> = {
  website: 'Web',
  mobile: 'Mobile',
  service_device: 'Maintenance',
  wordpress: 'Web',
  editing: 'Other',
}

const requestFetch = useRequestFetch()

const { data, pending, error, refresh } = await useAsyncData<DashboardResponse>(
  'admin-dashboard',
  () => requestFetch<DashboardResponse>('/api/admin/dashboard'),
)

const stats = computed(
  () =>
    data.value?.stats ?? {
      newOrders: '0',
      activeChats: '0',
      openLeads: '0',
      conversionRate: '0%',
    },
)

const series = computed(() => data.value?.series ?? [])
const recentOrders = computed(() => data.value?.recentOrders ?? [])
const leadCounts = computed(() => data.value?.leadCounts ?? {})
const today = computed(
  () =>
    data.value?.today ??
    new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date()),
)

const maxLeadCount = computed(() =>
  Math.max(1, ...LEAD_STAGE_ORDER.map((stage) => leadCounts.value[stage] ?? 0)),
)

function leadBarWidth(stage: string): string {
  const count = leadCounts.value[stage] ?? 0
  if (count <= 0) return '0%'
  return `${Math.max(6, Math.round((count / maxLeadCount.value) * 100))}%`
}
</script>

<template>
  <div class="space-y-6">
    <!-- Welcome banner -->
    <div class="glass-panel rounded-2xl p-5 sm:p-6 relative overflow-hidden">
      <div class="bg-primary/10 absolute inset-0 pointer-events-none" />
      <div class="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {{ today }}
          </p>
          <h2 class="mt-0.5 text-xl font-bold tracking-tight">Selamat datang kembali</h2>
          <p class="text-xs text-muted-foreground mt-0.5">
            Ringkasan aktivitas bisnis Anda hari ini.
          </p>
        </div>
      </div>
    </div>

    <div
      v-if="error && !data"
      role="alert"
      class="glass-panel rounded-2xl p-6 border border-destructive/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div class="flex items-start gap-2.5 text-sm text-destructive">
        <AlertCircle class="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p class="font-semibold">Gagal memuat ringkasan dashboard.</p>
          <p class="text-xs text-muted-foreground mt-0.5">
            Periksa koneksi atau coba muat ulang data.
          </p>
        </div>
      </div>
      <button
        type="button"
        class="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition cursor-pointer"
        @click="refresh()"
      >
        <RefreshCw class="h-3.5 w-3.5" aria-hidden="true" />
        Muat Ulang
      </button>
    </div>

    <div
      v-else-if="pending && !data"
      class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
      aria-busy="true"
      aria-label="Memuat ringkasan dashboard"
    >
      <div
        v-for="idx in 4"
        :key="idx"
        class="glass-card rounded-2xl p-6 h-32 animate-pulse bg-muted/30"
      />
    </div>

    <template v-else>
      <!-- KPI cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          :icon="Package"
          :value="stats.newOrders"
          label="Order Baru Hari Ini"
          value-id="stat-today-revenue"
        />
        <StatCard
          :icon="MessageSquare"
          icon-color-class="text-blue-500"
          :value="stats.activeChats"
          label="Chat Aktif"
          value-id="stat-monthly-orders"
        />
        <StatCard
          :icon="Users"
          icon-color-class="text-purple-500"
          :value="stats.openLeads"
          label="Leads Open"
          value-id="stat-pending-payments"
        />
        <StatCard
          :icon="TrendingUp"
          icon-color-class="text-green-500"
          :value="stats.conversionRate"
          label="Konversi"
          value-id="stat-conversion"
        />
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <div class="lg:col-span-2 glass-panel rounded-2xl p-5 min-w-0">
          <h2 class="text-sm font-semibold mb-4 text-muted-foreground uppercase tracking-wide">
            Revenue 7 Hari
          </h2>
          <RevenueChart :series="series" />
        </div>

        <div class="flex flex-col gap-4 sm:gap-6 min-w-0">
          <div class="glass-panel rounded-2xl p-5">
            <div class="flex items-center justify-between mb-3">
              <h2 class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Pipeline
              </h2>
              <NuxtLink
                to="/admin/pipeline"
                class="inline-flex min-h-[44px] items-center gap-1 px-1 text-xs text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
              >
                Board
                <ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
              </NuxtLink>
            </div>
            <div class="space-y-2.5 text-sm">
              <div v-for="stage in LEAD_STAGE_ORDER" :key="stage" class="space-y-1">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-muted-foreground text-xs">{{ LEAD_STAGE_LABELS[stage] }}</span>
                  <span class="font-semibold text-sm tabular-nums">
                    {{ leadCounts[stage] ?? 0 }}
                  </span>
                </div>
                <div class="h-1.5 w-full rounded-full bg-muted/60 overflow-hidden">
                  <div
                    class="h-full rounded-full transition-all duration-300"
                    :style="{
                      width: leadBarWidth(stage),
                      backgroundColor: `hsl(var(--status-${stage}))`,
                    }"
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <ActivityFeed />
          </div>
        </div>
      </div>

      <!-- Recent Orders -->
      <div class="glass-panel rounded-2xl p-5 cv-auto">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Order Terbaru
          </h2>
          <NuxtLink
            to="/admin/orders"
            class="inline-flex min-h-[44px] items-center gap-1 px-1 text-xs text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
          >
            Semua
            <ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
          </NuxtLink>
        </div>

        <EmptyState
          v-if="recentOrders.length === 0"
          :icon="ShoppingCart"
          title="Belum ada order"
          description="Order baru akan muncul di sini."
        />

        <div v-else class="overflow-x-auto">
          <table class="w-full border-collapse text-sm">
            <thead>
              <tr
                class="border-b border-border text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
              >
                <th class="pb-2 pr-3 font-semibold">Order</th>
                <th class="pb-2 pr-3 font-semibold">Customer</th>
                <th class="pb-2 pr-3 font-semibold">Layanan</th>
                <th class="pb-2 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="o in recentOrders" :key="o.id" class="dt-row">
                <td class="dt-cell font-mono text-xs tabular-nums py-2 pr-3">
                  <NuxtLink
                    :to="`/admin/orders/${o.id}`"
                    class="text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                  >
                    ORD-{{ o.id.slice(0, 8) }}
                  </NuxtLink>
                </td>
                <td class="dt-cell py-2 pr-3">{{ o.customer_name }}</td>
                <td class="dt-cell py-2 pr-3">
                  <span
                    class="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"
                  >
                    {{ SERVICE_LABEL[o.service_type] ?? o.service_type }}
                  </span>
                </td>
                <td class="dt-cell py-2">
                  <StatusBadge :status="o.status" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </div>
</template>
