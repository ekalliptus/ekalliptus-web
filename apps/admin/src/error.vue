<script setup lang="ts">
import { computed } from 'vue'
import { clearError, useHead } from '#imports'

const props = defineProps<{
  error?: {
    statusCode?: number
    statusMessage?: string
  }
}>()

const statusCode = computed(() => props.error?.statusCode || 404)
const isNotFound = computed(() => statusCode.value === 404)

const heading = computed(() => (isNotFound.value ? '404' : 'Error'))
const details = computed(() =>
  isNotFound.value
    ? 'The requested page could not be found.'
    : 'An unexpected error occurred.',
)

useHead({
  title: () => (isNotFound.value ? '404 | Ekalliptus Admin' : `${statusCode.value} | Ekalliptus Admin`),
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
})

function handleReset() {
  void clearError({ redirect: '/admin' })
}
</script>

<template>
  <main class="min-h-screen bg-background text-foreground pt-16 p-4 container mx-auto">
    <div class="max-w-md mx-auto glass-panel rounded-2xl p-6 text-center space-y-4">
      <h1 class="text-3xl font-bold">{{ heading }}</h1>
      <p class="text-sm text-muted-foreground">{{ details }}</p>
      <button
        type="button"
        class="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 cursor-pointer"
        @click="handleReset"
      >
        Kembali ke Dashboard
      </button>
    </div>
  </main>
</template>
