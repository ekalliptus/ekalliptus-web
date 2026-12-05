<script setup lang="ts">
import { BarChart3 } from 'lucide-vue-next'

definePageMeta({ layout: 'admin' })
</script>

<template>
  <div class="glass-panel rounded-2xl p-8 max-w-lg mx-auto mt-8 text-center flex flex-col items-center justify-center">
    <div class="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 text-primary">
      <BarChart3 class="h-8 w-8" aria-hidden="true" />
    </div>
    <h2 class="text-lg font-semibold mb-2">Laporan Bisnis</h2>
    <p class="text-sm text-muted-foreground leading-relaxed">
      Fitur laporan komprehensif sedang dalam pengembangan. Laporan grafik mingguan saat ini dapat diakses melalui chart di dashboard utama.
    </p>
  </div>
</template>
