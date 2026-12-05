<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { History } from 'lucide-vue-next'
import { navigateTo, useAsyncData, useRequestFetch, useRoute } from '#imports'

definePageMeta({ layout: 'admin' })

interface AuditLogRow {
  id: string
  action: string
  table_name: string
  record_id: string | null
  old_values: unknown
  new_values: unknown
  created_at: string | null
}

interface AuditLogsResponse {
  logs: AuditLogRow[]
  rows: AuditLogRow[]
  total: number
  totalPages: number
  page: number
}

const ACTION_VARIANT: Record<string, string> = {
  create: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  update: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  delete: 'bg-destructive/15 text-destructive',
}

const route = useRoute()
const requestFetch = useRequestFetch()

const queryTable = computed(() =>
  typeof route.query.table === 'string' ? route.query.table : '',
)
const queryAction = computed(() =>
  typeof route.query.action === 'string' ? route.query.action : '',
)
const queryPage = computed(() => {
  const n = Number(route.query.page ?? 1)
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1
})

const tableInput = ref(queryTable.value)
const actionInput = ref(queryAction.value)

watch(
  () => route.query,
  () => {
    tableInput.value = queryTable.value
    actionInput.value = queryAction.value
  },
)

const { data, pending, error, refresh } = await useAsyncData<AuditLogsResponse>(
  'admin-audit-logs',
  () =>
    requestFetch<AuditLogsResponse>('/api/admin/audit-logs', {
      query: {
        table: queryTable.value || undefined,
        action: queryAction.value || undefined,
        page: queryPage.value,
      },
    }),
  {
    watch: [() => route.query],
  },
)

const rows = computed(() => data.value?.rows ?? data.value?.logs ?? [])
const page = computed(() => data.value?.page ?? queryPage.value)
const totalPages = computed(() => Math.max(1, data.value?.totalPages ?? 1))

function formatTimestamp(value: string | null) {
  if (!value) return '-'
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '-' : d.toLocaleString('id-ID')
}

function applyFilters() {
  const query: Record<string, string> = {}
  if (tableInput.value) query.table = tableInput.value
  if (actionInput.value) query.action = actionInput.value
  void navigateTo({ path: '/admin/audit-logs', query })
}
</script>

<template>
  <div>
    <form
      class="glass-panel rounded-2xl p-4 mb-6 flex gap-3 flex-wrap items-center"
      @submit.prevent="applyFilters"
    >
      <label class="sr-only" for="audit-table-filter">Filter tabel</label>
      <select
        id="audit-table-filter"
        name="table"
        :value="tableInput"
        class="min-h-[44px] sm:min-h-0 rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
        @change="tableInput = ($event.target as HTMLSelectElement).value"
      >
        <option value="">Semua tabel</option>
        <option value="orders">orders</option>
        <option value="payments">payments</option>
        <option value="leads">leads</option>
        <option value="activities">activities</option>
        <option value="blog_posts">blog_posts</option>
        <option value="vouchers">vouchers</option>
      </select>

      <label class="sr-only" for="audit-action-filter">Filter aksi</label>
      <select
        id="audit-action-filter"
        name="action"
        :value="actionInput"
        class="min-h-[44px] sm:min-h-0 rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
        @change="actionInput = ($event.target as HTMLSelectElement).value"
      >
        <option value="">Semua aksi</option>
        <option value="create">create</option>
        <option value="update">update</option>
        <option value="delete">delete</option>
      </select>

      <button
        type="submit"
        class="min-h-[44px] sm:min-h-0 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition shadow-sm cursor-pointer"
      >
        Filter
      </button>
    </form>

    <div class="glass-panel rounded-2xl p-6">
      <div v-if="pending" class="py-10 text-center text-sm text-muted-foreground">
        Memuat audit log...
      </div>

      <div v-else-if="error" class="py-10 text-center space-y-3">
        <p class="text-sm text-destructive">
          Gagal memuat audit log. Periksa koneksi atau hak akses akun Anda.
        </p>
        <button
          type="button"
          class="inline-flex min-h-[44px] sm:min-h-0 items-center rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-accent/40 transition cursor-pointer"
          @click="refresh()"
        >
          Coba Lagi
        </button>
      </div>

      <div v-else-if="rows.length === 0" class="flex flex-col items-center justify-center text-center py-12 px-6">
        <div class="h-12 w-12 rounded-full bg-muted/40 flex items-center justify-center mb-4">
          <History class="h-6 w-6 text-muted-foreground" aria-hidden="true" />
        </div>
        <h3 class="text-base font-semibold mb-1">Belum ada audit log</h3>
        <p class="text-sm text-muted-foreground max-w-sm">
          Riwayat perubahan data admin akan tercatat di sini secara otomatis.
        </p>
      </div>

      <template v-else>
        <div class="overflow-x-auto">
          <table class="w-full border-collapse text-sm">
            <thead>
              <tr class="border-b border-border text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground [&>th]:pb-3 [&>th]:pr-4 [&>th:last-child]:pr-0">
                <th>Aksi</th>
                <th>Tabel</th>
                <th>Record ID</th>
                <th>Waktu</th>
                <th>Perubahan</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in rows" :key="r.id" class="dt-row align-top">
                <td class="dt-cell pr-4">
                  <span
                    :class="[
                      'inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium',
                      ACTION_VARIANT[r.action] || 'bg-muted text-muted-foreground',
                    ]"
                  >
                    {{ r.action }}
                  </span>
                </td>
                <td class="dt-cell pr-4 text-muted-foreground font-medium">
                  {{ r.table_name }}
                </td>
                <td class="dt-cell pr-4 font-mono text-xs text-muted-foreground">
                  {{ r.record_id ? r.record_id : '-' }}
                </td>
                <td class="dt-cell pr-4 text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                  {{ formatTimestamp(r.created_at) }}
                </td>
                <td class="dt-cell">
                  <details v-if="r.new_values || r.old_values" class="group">
                    <summary class="text-xs cursor-pointer text-primary list-none select-none hover:underline">
                      Lihat perubahan
                    </summary>
                    <pre class="text-xs bg-muted/30 border border-border/30 rounded-md p-2 mt-1 overflow-x-auto font-mono max-w-md">{{ JSON.stringify({ old: r.old_values, new: r.new_values }, null, 2) }}</pre>
                  </details>
                  <span v-else class="text-xs text-muted-foreground">-</span>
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
