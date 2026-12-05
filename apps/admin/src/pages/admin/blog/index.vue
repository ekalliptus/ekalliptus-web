<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { FileText, Plus, Search } from 'lucide-vue-next'
import { navigateTo, useAsyncData, useRequestFetch, useRoute } from '#imports'

definePageMeta({ layout: 'admin' })

interface BlogPostItem {
  id: string
  title: string
  slug: string
  locale: string
  category: string | null
  status: string
  updated_at: string | null
}

interface BlogListResponse {
  posts: BlogPostItem[]
  total: number
  totalPages: number
  page: number
  search: string
  status: string
  locale: string
}

const LOCALE_FLAG: Record<string, string> = {
  id: '🇮🇩',
  en: '🇬🇧',
  ja: '🇯🇵',
  ko: '🇰🇷',
  ru: '🇷🇺',
  ar: '🇸🇦',
  tr: '🇹🇷',
}

const STATUS_MAP: Record<string, { token: string; label: string }> = {
  published: { token: 'paid', label: 'Published' },
  draft: { token: 'new', label: 'Draft' },
  archived: { token: 'proposal', label: 'Archived' },
}

const route = useRoute()
const requestFetch = useRequestFetch()

const querySearch = computed(() =>
  typeof route.query.search === 'string' ? route.query.search : '',
)
const queryStatus = computed(() =>
  typeof route.query.status === 'string' ? route.query.status : '',
)
const queryLocale = computed(() =>
  typeof route.query.locale === 'string' ? route.query.locale : '',
)
const queryPage = computed(() => {
  const n = Number(route.query.page ?? 1)
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1
})

const searchInput = ref(querySearch.value)
const statusInput = ref(queryStatus.value)
const localeInput = ref(queryLocale.value)

watch(
  () => route.query,
  () => {
    searchInput.value = querySearch.value
    statusInput.value = queryStatus.value
    localeInput.value = queryLocale.value
  },
)

const { data, pending, error, refresh } = await useAsyncData<BlogListResponse>(
  'admin-blog-list',
  () =>
    requestFetch<BlogListResponse>('/api/admin/blog', {
      query: {
        search: querySearch.value || undefined,
        status: queryStatus.value || undefined,
        locale: queryLocale.value || undefined,
        page: queryPage.value,
      },
    }),
  {
    watch: [() => route.query],
  },
)

const posts = computed(() => data.value?.posts ?? [])
const total = computed(() => data.value?.total ?? 0)
const page = computed(() => data.value?.page ?? queryPage.value)
const totalPages = computed(() => Math.max(1, data.value?.totalPages ?? 1))

function getStatusBadge(status: string) {
  const key = String(status ?? '').toLowerCase().trim()
  return STATUS_MAP[key] ?? { token: 'info', label: status || '-' }
}

function formatUpdatedDate(value: string | null) {
  if (!value) return '-'
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '-' : d.toLocaleDateString('id-ID')
}

function applyFilters() {
  const query: Record<string, string> = {}
  const trimmedSearch = searchInput.value.trim()
  if (trimmedSearch) query.search = trimmedSearch
  if (statusInput.value) query.status = statusInput.value
  if (localeInput.value) query.locale = localeInput.value
  void navigateTo({ path: '/admin/blog', query })
}
</script>

<template>
  <div>
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 class="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        <span class="text-primary tabular-nums">{{ total }}</span> post
      </h2>
      <NuxtLink
        to="/admin/blog/new"
        class="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 sm:py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition active:scale-[0.98] cursor-pointer"
      >
        <Plus class="h-3.5 w-3.5" aria-hidden="true" />
        Tulis Post Baru
      </NuxtLink>
    </div>

    <form
      class="glass-panel rounded-2xl p-4 sm:p-5 mb-6 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between"
      @submit.prevent="applyFilters"
    >
      <div class="relative w-full md:w-80">
        <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-muted-foreground">
          <Search class="h-4 w-4" aria-hidden="true" />
        </span>
        <label for="blog-search" class="sr-only">Cari judul</label>
        <input
          id="blog-search"
          type="search"
          name="search"
          :value="searchInput"
          placeholder="Cari judul..."
          class="block w-full min-h-[44px] sm:min-h-0 pl-9 pr-3 py-2 text-sm bg-input border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
          @input="searchInput = ($event.target as HTMLInputElement).value"
        />
      </div>

      <div class="flex flex-wrap gap-3 w-full md:w-auto md:justify-end">
        <label class="flex items-center gap-2 text-sm">
          <span class="text-muted-foreground text-xs font-medium uppercase tracking-wide hidden sm:inline">Status</span>
          <select
            name="status"
            :value="statusInput"
            class="block min-h-[44px] sm:min-h-0 rounded-xl border border-border bg-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
            @change="statusInput = ($event.target as HTMLSelectElement).value"
          >
            <option value="">Semua Status</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </label>

        <label class="flex items-center gap-2 text-sm">
          <span class="text-muted-foreground text-xs font-medium uppercase tracking-wide hidden sm:inline">Bahasa</span>
          <select
            name="locale"
            :value="localeInput"
            class="block min-h-[44px] sm:min-h-0 rounded-xl border border-border bg-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
            @change="localeInput = ($event.target as HTMLSelectElement).value"
          >
            <option value="">Semua Bahasa</option>
            <option value="id">🇮🇩 Indonesia</option>
            <option value="en">🇬🇧 English</option>
            <option value="ja">🇯🇵 日本語</option>
            <option value="ko">🇰🇷 Korea</option>
            <option value="ru">🇷🇺 Rusia</option>
            <option value="ar">🇸🇦 Arab</option>
            <option value="tr">🇹🇷 Turki</option>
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
      <div v-if="pending" class="py-10 text-center text-sm text-muted-foreground">
        Memuat daftar artikel blog...
      </div>

      <div v-else-if="error" class="py-10 text-center space-y-3">
        <p class="text-sm text-destructive">
          Gagal memuat artikel blog. Periksa koneksi atau hak akses akun Anda.
        </p>
        <button
          type="button"
          class="inline-flex min-h-[44px] sm:min-h-0 items-center rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-accent/40 transition cursor-pointer"
          @click="refresh()"
        >
          Coba Lagi
        </button>
      </div>

      <div v-else-if="posts.length === 0" class="flex flex-col items-center justify-center text-center py-12 px-6">
        <div class="h-12 w-12 rounded-full bg-muted/40 flex items-center justify-center mb-4">
          <FileText class="h-6 w-6 text-muted-foreground" aria-hidden="true" />
        </div>
        <h3 class="text-base font-semibold mb-1">Belum ada post</h3>
        <p class="text-sm text-muted-foreground max-w-sm">
          Buat artikel baru atau ubah filter pencarian untuk melihat daftar artikel.
        </p>
        <NuxtLink
          to="/admin/blog/new"
          class="mt-4 inline-flex min-h-[44px] sm:min-h-0 items-center rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition"
        >
          Tulis Post Pertama
        </NuxtLink>
      </div>

      <template v-else>
        <ul class="divide-y divide-border/40">
          <li
            v-for="post in posts"
            :key="post.id"
            class="flex items-center justify-between gap-3 py-3 group"
          >
            <div class="min-w-0 flex-1">
              <NuxtLink
                :to="`/admin/blog/${post.id}`"
                class="block truncate text-sm font-medium hover:text-primary transition"
              >
                {{ post.title }}
              </NuxtLink>
              <div class="text-xs text-muted-foreground mt-0.5 truncate">
                {{ LOCALE_FLAG[post.locale] ?? '🌐' }} {{ post.category ?? 'Uncategorized' }} · {{ formatUpdatedDate(post.updated_at) }}
              </div>
            </div>
            <span
              class="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium"
              :style="{
                backgroundColor: `hsl(var(--status-${getStatusBadge(post.status).token}) / 0.14)`,
                color: `hsl(var(--status-${getStatusBadge(post.status).token}))`,
              }"
            >
              <span
                class="h-1.5 w-1.5 rounded-full"
                :style="{ backgroundColor: `hsl(var(--status-${getStatusBadge(post.status).token}))` }"
                aria-hidden="true"
              />
              {{ getStatusBadge(post.status).label }}
            </span>
          </li>
        </ul>
        <Pagination :page="page" :total-pages="totalPages" :base-url="route.fullPath" />
      </template>
    </div>
  </div>
</template>
