<script setup lang="ts">
import { computed } from 'vue'
import { AlertCircle, Eye, RefreshCw, ShoppingCart } from 'lucide-vue-next'
import { definePageMeta, useAsyncData, useHead, useRequestFetch, useRoute } from '#imports'

definePageMeta({
  layout: 'admin',
})

useHead({
  title: 'Orders | Ekalliptus Admin',
})

interface OrderItem {
  id: string
  customer_name: string
  whatsapp: string
  service_type: string
  status: string
  created_at: string | null
}

interface OrdersResponse {
  orders: OrderItem[]
  total: number
  page: number
  totalPages: number
  search: string
  service: string
  status: string
}

const SERVICE_LABEL: Record<string, string> = {
  website: 'Website',
  mobile: 'Mobile App',
  service_device: 'Maintenance',
  wordpress: 'Web',
  editing: 'Other',
}

const route = useRoute()
const requestFetch = useRequestFetch()

const search = computed(() => (typeof route.query.search === 'string' ? route.query.search : ''))
const service = computed(() => (typeof route.query.service === 'string' ? route.query.service : ''))
const status = computed(() => (typeof route.query.status === 'string' ? route.query.status : ''))
const page = computed(() => {
  const raw = Number(route.query.page ?? 1)
  return Number.isFinite(raw) && raw >= 1 ? Math.floor(raw) : 1
})

const { data, pending, error, refresh } = await useAsyncData<OrdersResponse>(
  'admin-orders',
  () =>
    requestFetch<OrdersResponse>('/api/admin/orders', {
      query: {
        search: search.value,
        service: service.value,
        status: status.value,
        page: page.value,
      },
    }),
  {
    watch: [search, service, status, page],
  },
)

const orders = computed(() => data.value?.orders ?? [])
const total = computed(() => data.value?.total ?? 0)
const currentPage = computed(() => data.value?.page ?? page.value)
const totalPages = computed(() => data.value?.totalPages ?? 1)

const hasActiveFilters = computed(() => Boolean(search.value || service.value || status.value))

const isForbidden = computed(() => {
  const errObj = error.value as { statusCode?: number; status?: number } | null
  return errObj?.statusCode === 403 || errObj?.status === 403
})

const filters = computed(() => [
  {
    name: 'service',
    label: 'Layanan',
    selected: service.value,
    options: [
      { value: '', label: 'Semua Layanan' },
      { value: 'website', label: 'Website' },
      { value: 'mobile', label: 'Mobile App' },
      { value: 'service_device', label: 'Maintenance' },
    ],
  },
  {
    name: 'status',
    label: 'Status',
    selected: status.value,
    options: [
      { value: '', label: 'Semua Status' },
      { value: 'new', label: 'Baru' },
      { value: 'contacted', label: 'Dihubungi' },
      { value: 'in_progress', label: 'Dikerjakan' },
      { value: 'done', label: 'Selesai' },
      { value: 'cancelled', label: 'Dibatalkan' },
    ],
  },
])

function formatOrderDate(createdAt: string | null): string {
  if (!createdAt) return '-'
  const d = new Date(createdAt)
  if (Number.isNaN(d.getTime())) return '-'
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}
</script>

<template>
  <div>
    <SearchFilter
      placeholder="Cari nama, WA..."
      :value="search"
      name="search"
      action="/admin/orders"
      :filters="filters"
    />

    <div class="glass-panel rounded-2xl p-5">
      <div class="mb-4 flex items-center justify-between gap-2">
        <h2 class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          <span class="text-primary tabular-nums">{{ total }}</span> order
        </h2>
        <span v-if="pending && data" class="text-xs text-muted-foreground">Memperbarui...</span>
      </div>

      <div
        v-if="isForbidden"
        role="alert"
        class="py-8 text-center space-y-3"
      >
        <p class="text-sm font-medium text-destructive">
          Anda tidak memiliki akses ke halaman orders.
        </p>
        <NuxtLink
          to="/admin"
          class="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition"
        >
          Kembali ke Dashboard
        </NuxtLink>
      </div>

      <div
        v-else-if="error && !data"
        role="alert"
        class="py-8 flex flex-col items-center text-center gap-3"
      >
        <div class="flex items-center gap-2 text-sm text-destructive">
          <AlertCircle class="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Gagal memuat daftar order.</span>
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
        v-else-if="pending && !data"
        class="py-12 text-center text-sm text-muted-foreground"
        aria-busy="true"
      >
        Memuat daftar order...
      </div>

      <EmptyState
        v-else-if="orders.length === 0"
        :icon="ShoppingCart"
        :title="hasActiveFilters ? 'Order tidak ditemukan' : 'Belum ada order'"
        :description="
          hasActiveFilters
            ? 'Coba ubah kata kunci pencarian atau reset filter yang aktif.'
            : 'Order yang masuk akan muncul di sini.'
        "
        :cta-label="hasActiveFilters ? 'Reset Filter' : undefined"
        :cta-href="hasActiveFilters ? '/admin/orders' : undefined"
      />

      <template v-else>
        <DataTable>
          <template #headers>
            <th>Order</th>
            <th>Customer</th>
            <th>Layanan</th>
            <th>Status</th>
            <th>Tanggal</th>
            <th><span class="sr-only">Detail</span></th>
          </template>
          <tr v-for="o in orders" :key="o.id" class="dt-row">
            <td class="dt-cell font-mono text-xs tabular-nums pr-3">
              ORD-{{ o.id.slice(0, 8) }}
            </td>
            <td class="dt-cell pr-3">
              <div class="font-medium text-sm">{{ o.customer_name }}</div>
              <div class="text-xs text-muted-foreground tabular-nums">{{ o.whatsapp }}</div>
            </td>
            <td class="dt-cell pr-3">
              <span class="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                {{ SERVICE_LABEL[o.service_type] ?? o.service_type }}
              </span>
            </td>
            <td class="dt-cell pr-3">
              <StatusBadge :status="o.status" />
            </td>
            <td class="dt-cell text-xs text-muted-foreground tabular-nums pr-3">
              {{ formatOrderDate(o.created_at) }}
            </td>
            <td class="dt-cell text-right">
              <NuxtLink
                :to="`/admin/orders/${o.id}`"
                class="inline-flex min-h-[44px] items-center gap-1 px-2 text-xs text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
              >
                <Eye class="h-3.5 w-3.5" aria-hidden="true" />
                Detail
              </NuxtLink>
            </td>
          </tr>
        </DataTable>

        <Pagination
          :page="currentPage"
          :total-pages="totalPages"
          :base-url="route.fullPath"
        />
      </template>
    </div>
  </div>
</template>
