<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Eye, Search, Users } from 'lucide-vue-next'
import { formatIDR } from '@ekalliptus/core'
import { navigateTo, useAsyncData, useRequestFetch, useRoute } from '#imports'

definePageMeta({ layout: 'admin' })

interface CustomerSummaryItem {
  id: string
  whatsapp: string
  customer_name: string
  email: string | null
  company: string | null
  total_orders: number
  total_spent: number
  last_order_at: string | null
  primary_service: string | null
}

interface CustomersListResponse {
  customers: CustomerSummaryItem[]
  total: number
  totalPages: number
  page: number
  search: string
  service: string
  sort: 'recent' | 'spend' | 'orders'
}

const route = useRoute()
const requestFetch = useRequestFetch()

const querySearch = computed(() =>
  typeof route.query.search === 'string' ? route.query.search : '',
)
const queryService = computed(() =>
  typeof route.query.service === 'string' ? route.query.service : '',
)
const querySort = computed<'recent' | 'spend' | 'orders'>(() => {
  const s = route.query.sort
  return s === 'spend' || s === 'orders' ? s : 'recent'
})
const queryPage = computed(() => {
  const n = Number(route.query.page ?? 1)
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1
})

const searchInput = ref(querySearch.value)
const serviceInput = ref(queryService.value)
const sortInput = ref<'recent' | 'spend' | 'orders'>(querySort.value)

watch(
  () => route.query,
  () => {
    searchInput.value = querySearch.value
    serviceInput.value = queryService.value
    sortInput.value = querySort.value
  },
)

const { data, pending, error, refresh } = await useAsyncData<CustomersListResponse>(
  'admin-customers-list',
  () =>
    requestFetch<CustomersListResponse>('/api/admin/customers', {
      query: {
        search: querySearch.value || undefined,
        service: queryService.value || undefined,
        sort: querySort.value,
        page: queryPage.value,
      },
    }),
  {
    watch: [() => route.query],
  },
)

const customers = computed(() => data.value?.customers ?? [])
const total = computed(() => data.value?.total ?? 0)
const page = computed(() => data.value?.page ?? queryPage.value)
const totalPages = computed(() => Math.max(1, data.value?.totalPages ?? 1))

function applyFilters() {
  const query: Record<string, string> = {}
  const trimmed = searchInput.value.trim()
  if (trimmed) query.search = trimmed
  if (serviceInput.value) query.service = serviceInput.value
  if (sortInput.value && sortInput.value !== 'recent') query.sort = sortInput.value
  void navigateTo({ path: '/admin/customers', query })
}
</script>

<template>
  <div>
    <form
      class="glass-panel rounded-2xl p-4 sm:p-5 mb-6 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between"
      @submit.prevent="applyFilters"
    >
      <div class="relative w-full md:w-80">
        <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-muted-foreground">
          <Search class="h-4 w-4" aria-hidden="true" />
        </span>
        <label for="customer-search" class="sr-only">Cari nama, email, WhatsApp</label>
        <input
          id="customer-search"
          type="search"
          name="search"
          :value="searchInput"
          placeholder="Cari nama, email, WhatsApp..."
          class="block w-full min-h-[44px] sm:min-h-0 pl-9 pr-3 py-2 text-sm bg-input border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
          @input="searchInput = ($event.target as HTMLInputElement).value"
        />
      </div>

      <div class="flex flex-wrap gap-3 w-full md:w-auto md:justify-end">
        <label class="flex items-center gap-2 text-sm">
          <span class="text-muted-foreground text-xs font-medium uppercase tracking-wide hidden sm:inline">Layanan</span>
          <select
            name="service"
            :value="serviceInput"
            class="block min-h-[44px] sm:min-h-0 rounded-xl border border-border bg-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
            @change="serviceInput = ($event.target as HTMLSelectElement).value"
          >
            <option value="">Semua Layanan</option>
            <option value="website">Website</option>
            <option value="mobile">Mobile App</option>
            <option value="service_device">Maintenance</option>
          </select>
        </label>

        <label class="flex items-center gap-2 text-sm">
          <span class="text-muted-foreground text-xs font-medium uppercase tracking-wide hidden sm:inline">Urutkan</span>
          <select
            name="sort"
            :value="sortInput"
            class="block min-h-[44px] sm:min-h-0 rounded-xl border border-border bg-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
            @change="sortInput = (($event.target as HTMLSelectElement).value as 'recent' | 'spend' | 'orders')"
          >
            <option value="recent">Terbaru</option>
            <option value="spend">Total Spend</option>
            <option value="orders">Total Order</option>
          </select>
        </label>

        <button
          type="submit"
          class="min-h-[44px] sm:min-h-0 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition shadow-sm cursor-pointer"
        >
          Terapkan
        </button>
      </div>
    </form>

    <div class="glass-panel rounded-2xl p-5">
      <div class="mb-4">
        <h2 class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          <span class="text-primary tabular-nums">{{ total }}</span> pelanggan
        </h2>
      </div>

      <div v-if="pending" class="py-10 text-center text-sm text-muted-foreground">
        Memuat daftar pelanggan...
      </div>

      <div v-else-if="error" class="py-10 text-center space-y-3">
        <p class="text-sm text-destructive">
          Gagal memuat data pelanggan. Periksa koneksi atau hak akses akun Anda.
        </p>
        <button
          type="button"
          class="inline-flex min-h-[44px] sm:min-h-0 items-center rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-accent/40 transition cursor-pointer"
          @click="refresh()"
        >
          Coba Lagi
        </button>
      </div>

      <div v-else-if="customers.length === 0" class="flex flex-col items-center justify-center text-center py-12 px-6">
        <div class="h-12 w-12 rounded-full bg-muted/40 flex items-center justify-center mb-4">
          <Users class="h-6 w-6 text-muted-foreground" aria-hidden="true" />
        </div>
        <h3 class="text-base font-semibold mb-1">Belum ada pelanggan</h3>
        <p class="text-sm text-muted-foreground max-w-sm">
          Pelanggan muncul setelah order pertama masuk.
        </p>
      </div>

      <template v-else>
        <div class="overflow-x-auto">
          <table class="w-full border-collapse text-sm">
            <thead>
              <tr class="border-b border-border text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground [&>th]:pb-3 [&>th]:pr-4 [&>th:last-child]:pr-0">
                <th>Nama</th>
                <th>Kontak</th>
                <th>Layanan</th>
                <th class="text-right">Order</th>
                <th class="text-right">Spend</th>
                <th class="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="c in customers" :key="c.id" class="dt-row">
                <td class="dt-cell pr-4">
                  <div class="font-medium text-sm">{{ c.customer_name }}</div>
                  <div v-if="c.company" class="text-xs text-muted-foreground">{{ c.company }}</div>
                </td>
                <td class="dt-cell pr-4 text-xs text-muted-foreground">
                  <div v-if="c.email">{{ c.email }}</div>
                  <div>{{ c.whatsapp }}</div>
                </td>
                <td class="dt-cell pr-4">
                  <span class="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                    {{ c.primary_service || '-' }}
                  </span>
                </td>
                <td class="dt-cell pr-4 text-right font-medium text-sm tabular-nums">
                  {{ c.total_orders }}
                </td>
                <td class="dt-cell pr-4 text-right font-semibold text-sm tabular-nums">
                  {{ formatIDR(c.total_spent) }}
                </td>
                <td class="dt-cell text-right">
                  <NuxtLink
                    :to="`/admin/customers/${c.id}`"
                    class="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1 text-xs text-primary hover:underline"
                  >
                    <Eye class="h-3.5 w-3.5" aria-hidden="true" />
                    Detail
                  </NuxtLink>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <Pagination :page="page" :total-pages="totalPages" :base-url="route.fullPath" />
      </template>
    </div>
  </div>
</template>
