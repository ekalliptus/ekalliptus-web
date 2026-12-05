<script setup lang="ts">
import { definePageMeta, navigateTo } from '#imports'

definePageMeta({
  layout: false,
})

await navigateTo('/admin', { replace: true, redirectCode: 302 })
</script>

<template>
  <main class="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
    <p class="text-sm text-muted-foreground">Mengalihkan ke admin...</p>
  </main>
</template>
