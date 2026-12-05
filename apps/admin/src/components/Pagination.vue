<script setup lang="ts">
import { computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

interface Props {
  page: number
  totalPages: number
  baseUrl: string
}

const props = defineProps<Props>()

const cleanUrls = computed(() => {
  const urlObj = new URL(props.baseUrl, 'http://localhost')
  urlObj.searchParams.delete('page')
  const cleanBaseUrl = urlObj.pathname + urlObj.search
  const cleanSep = cleanBaseUrl.includes('?') ? '&' : '?'

  return {
    prevUrl: props.page > 1 ? `${cleanBaseUrl}${cleanSep}page=${props.page - 1}` : null,
    nextUrl: props.page < props.totalPages ? `${cleanBaseUrl}${cleanSep}page=${props.page + 1}` : null,
  }
})
</script>

<template>
  <nav class="flex flex-wrap items-center justify-between gap-3 mt-4 text-sm" aria-label="Pagination">
    <p class="text-muted-foreground tabular-nums">
      Halaman {{ page }} dari {{ totalPages }}
    </p>
    <div class="flex gap-2">
      <NuxtLink
        v-if="cleanUrls.prevUrl"
        :to="cleanUrls.prevUrl"
        class="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-border px-3 py-1.5 hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition"
      >
        <ChevronLeft class="h-4 w-4" />
        Sebelumnya
      </NuxtLink>
      <span
        v-else
        class="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-muted-foreground opacity-50"
        aria-disabled="true"
      >
        <ChevronLeft class="h-4 w-4" />
        Sebelumnya
      </span>

      <NuxtLink
        v-if="cleanUrls.nextUrl"
        :to="cleanUrls.nextUrl"
        class="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-border px-3 py-1.5 hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition"
      >
        Selanjutnya
        <ChevronRight class="h-4 w-4" />
      </NuxtLink>
      <span
        v-else
        class="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-muted-foreground opacity-50"
        aria-disabled="true"
      >
        Selanjutnya
        <ChevronRight class="h-4 w-4" />
      </span>
    </div>
  </nav>
</template>
