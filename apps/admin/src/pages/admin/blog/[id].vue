<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ArrowLeft, Trash2 } from 'lucide-vue-next'
import { navigateTo, useAsyncData, useRequestFetch, useRoute } from '#imports'
import BlogEditor from '~/components/editor/BlogEditor.vue'

definePageMeta({ layout: 'admin' })

interface BlogPostDetail {
  id: string
  title: string
  slug: string
  locale: string
  category: string | null
  tags: string[] | null
  description: string | null
  body_html: string | null
  image: string | null
  image_alt: string | null
  status: string
  featured: boolean
}

const route = useRoute()
const requestFetch = useRequestFetch()

const postId = computed(() => String(route.params.id ?? ''))

const { data, pending, error, refresh } = await useAsyncData<{ post: BlogPostDetail | null }>(
  `admin-blog-detail-${postId.value}`,
  () => requestFetch<{ post: BlogPostDetail | null }>(`/api/admin/blog/${encodeURIComponent(postId.value)}`),
  {
    watch: [postId],
  },
)

const post = computed(() => data.value?.post ?? null)

const title = ref('')
const slug = ref('')
const locale = ref('id')
const category = ref('')
const tags = ref('')
const description = ref('')
const bodyHtml = ref('')
const image = ref('')
const imageAlt = ref('')
const status = ref('draft')
const featured = ref(false)

const errorMsg = ref('')
const submitting = ref(false)
const deleting = ref(false)

watch(
  post,
  (loaded) => {
    if (!loaded) return
    title.value = loaded.title ?? ''
    slug.value = loaded.slug ?? ''
    locale.value = loaded.locale ?? 'id'
    category.value = loaded.category ?? ''
    tags.value = Array.isArray(loaded.tags) ? loaded.tags.join(', ') : ''
    description.value = loaded.description ?? ''
    bodyHtml.value = loaded.body_html ?? ''
    image.value = loaded.image ?? ''
    imageAlt.value = loaded.image_alt ?? ''
    status.value = loaded.status ?? 'draft'
    featured.value = Boolean(loaded.featured)
  },
  { immediate: true },
)

async function handleSubmit() {
  if (!post.value) return
  errorMsg.value = ''

  const trimmedTitle = title.value.trim()
  const trimmedSlug = slug.value.trim()
  if (!trimmedTitle || !trimmedSlug) {
    errorMsg.value = 'Judul dan Slug wajib diisi.'
    return
  }

  submitting.value = true
  try {
    const res = await requestFetch<{ post?: unknown; redirectTo?: string; error?: string }>(
      `/api/admin/blog/${encodeURIComponent(postId.value)}`,
      {
        method: 'POST',
        body: {
          title: trimmedTitle,
          slug: trimmedSlug,
          locale: locale.value,
          category: category.value.trim(),
          tags: tags.value,
          description: description.value.trim(),
          body_html: bodyHtml.value,
          image: image.value.trim(),
          image_alt: imageAlt.value.trim(),
          status: status.value,
          featured: featured.value,
        },
      },
    )

    if (res?.error) {
      errorMsg.value = res.error
      return
    }

    await navigateTo(res?.redirectTo || '/admin/blog')
  } catch (err: any) {
    const serverError = err?.data?.error || err?.statusMessage || err?.message
    errorMsg.value = serverError || 'Terjadi kesalahan sistem.'
  } finally {
    submitting.value = false
  }
}

async function handleDelete() {
  if (!post.value || deleting.value) return
  if (!window.confirm('Hapus post ini?')) return

  errorMsg.value = ''
  deleting.value = true
  try {
    const res = await requestFetch<{ ok?: boolean; redirectTo?: string; error?: string }>(
      `/api/admin/blog/${encodeURIComponent(postId.value)}`,
      {
        method: 'POST',
        body: { intent: 'delete' },
      },
    )

    if (res?.error) {
      errorMsg.value = res.error
      return
    }

    await navigateTo(res?.redirectTo || '/admin/blog')
  } catch (err: any) {
    const serverError = err?.data?.error || err?.statusMessage || err?.message
    errorMsg.value = serverError || 'Gagal menghapus post.'
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <div>
    <NuxtLink
      to="/admin/blog"
      class="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-4 transition"
    >
      <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
      Kembali ke blog
    </NuxtLink>

    <div v-if="pending" class="glass-panel rounded-2xl p-6 max-w-3xl text-sm text-muted-foreground">
      Memuat artikel blog...
    </div>

    <div v-else-if="error" class="glass-panel rounded-2xl p-6 max-w-3xl space-y-3">
      <p class="text-sm text-destructive">Gagal memuat artikel blog.</p>
      <button
        type="button"
        class="inline-flex min-h-[44px] sm:min-h-0 items-center rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-accent/40 transition cursor-pointer"
        @click="refresh()"
      >
        Coba Lagi
      </button>
    </div>

    <div v-else-if="!post" class="glass-panel rounded-2xl p-6 max-w-3xl space-y-3">
      <p class="text-sm text-muted-foreground">Artikel blog tidak ditemukan.</p>
      <NuxtLink
        to="/admin/blog"
        class="inline-flex min-h-[44px] sm:min-h-0 items-center rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition"
      >
        Kembali ke daftar blog
      </NuxtLink>
    </div>

    <template v-else>
      <div
        v-if="errorMsg"
        role="alert"
        class="mb-4 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive max-w-3xl"
      >
        {{ errorMsg }}
      </div>

      <form
        class="glass-panel rounded-2xl p-5 sm:p-6 max-w-3xl space-y-4"
        @submit.prevent="handleSubmit"
      >
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label class="block">
            <span class="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Judul</span>
            <input
              name="title"
              required
              :value="title"
              class="mt-1.5 block w-full rounded-lg border border-border bg-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
              @input="title = ($event.target as HTMLInputElement).value"
            />
          </label>
          <label class="block">
            <span class="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Slug</span>
            <input
              name="slug"
              required
              :value="slug"
              class="mt-1.5 block w-full rounded-lg border border-border bg-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
              @input="slug = ($event.target as HTMLInputElement).value"
            />
          </label>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label class="block">
            <span class="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Bahasa</span>
            <select
              name="locale"
              required
              :value="locale"
              class="mt-1.5 block w-full rounded-lg border border-border bg-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
              @change="locale = ($event.target as HTMLSelectElement).value"
            >
              <option value="id">🇮🇩 Indonesia</option>
              <option value="en">🇬🇧 English</option>
              <option value="ja">🇯🇵 日本語</option>
              <option value="ko">🇰🇷 한국어</option>
              <option value="ru">🇷🇺 Русский</option>
              <option value="ar">🇸🇦 العربية</option>
              <option value="tr">🇹🇷 Türkçe</option>
            </select>
          </label>
          <label class="block">
            <span class="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Kategori</span>
            <input
              name="category"
              :value="category"
              class="mt-1.5 block w-full rounded-lg border border-border bg-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
              @input="category = ($event.target as HTMLInputElement).value"
            />
          </label>
          <label class="block">
            <span class="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Tags (pisah koma)</span>
            <input
              name="tags"
              :value="tags"
              class="mt-1.5 block w-full rounded-lg border border-border bg-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
              @input="tags = ($event.target as HTMLInputElement).value"
            />
          </label>
        </div>

        <label class="block">
          <span class="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Deskripsi (meta)</span>
          <textarea
            name="description"
            rows="2"
            :value="description"
            class="mt-1.5 block w-full rounded-lg border border-border bg-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none transition"
            @input="description = ($event.target as HTMLTextAreaElement).value"
          />
        </label>

        <div class="block">
          <span class="text-[11px] font-medium text-muted-foreground uppercase tracking-wide mb-1.5 block">Konten</span>
          <BlogEditor
            :initial-content="bodyHtml"
            :model-value="bodyHtml"
            @update:model-value="bodyHtml = $event"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label class="block">
            <span class="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Image URL</span>
            <input
              name="image"
              :value="image"
              class="mt-1.5 block w-full rounded-lg border border-border bg-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
              @input="image = ($event.target as HTMLInputElement).value"
            />
          </label>
          <label class="block">
            <span class="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Image Alt</span>
            <input
              name="image_alt"
              :value="imageAlt"
              class="mt-1.5 block w-full rounded-lg border border-border bg-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
              @input="imageAlt = ($event.target as HTMLInputElement).value"
            />
          </label>
          <label class="block">
            <span class="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Status</span>
            <select
              name="status"
              :value="status"
              class="mt-1.5 block w-full rounded-lg border border-border bg-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
              @change="status = ($event.target as HTMLSelectElement).value"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </label>
        </div>

        <label class="inline-flex items-center gap-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            name="featured"
            :checked="featured"
            class="rounded border-border cursor-pointer"
            @change="featured = ($event.target as HTMLInputElement).checked"
          />
          Featured
        </label>

        <div class="flex flex-wrap justify-between gap-2 pt-2">
          <button
            type="button"
            :disabled="deleting || submitting"
            class="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1 rounded-lg border border-destructive/40 text-destructive px-3.5 py-2 sm:py-1.5 text-sm hover:bg-destructive/10 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            @click="handleDelete"
          >
            <Trash2 class="h-3.5 w-3.5" aria-hidden="true" />
            {{ deleting ? 'Menghapus...' : 'Hapus' }}
          </button>

          <div class="flex gap-2">
            <NuxtLink
              to="/admin/blog"
              class="inline-flex min-h-[44px] sm:min-h-0 items-center rounded-lg border border-border px-3.5 py-2 sm:py-1.5 text-sm hover:bg-accent/40 transition"
            >
              Batal
            </NuxtLink>
            <button
              type="submit"
              :disabled="submitting || deleting"
              class="min-h-[44px] sm:min-h-0 rounded-lg bg-primary px-4 py-2 sm:py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ submitting ? 'Menyimpan...' : 'Simpan' }}
            </button>
          </div>
        </div>
      </form>
    </template>
  </div>
</template>
