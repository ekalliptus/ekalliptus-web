<script setup lang="ts">
import { Activity } from 'lucide-vue-next'

definePageMeta({ layout: 'admin' })
</script>

<template>
  <div class="glass-panel rounded-2xl p-8 max-w-lg mx-auto mt-8 text-center flex flex-col items-center justify-center">
    <div class="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 text-primary">
      <Activity class="h-8 w-8" aria-hidden="true" />
    </div>
    <h2 class="text-lg font-semibold mb-2">Aktivitas Sistem</h2>
    <p class="text-sm text-muted-foreground leading-relaxed">
      Aktivitas sistem dapat dipantau melalui halaman dashboard utama (Live Activity Log) atau menu Audit Logs untuk riwayat lengkap transaksi.
    </p>
  </div>
</template>
