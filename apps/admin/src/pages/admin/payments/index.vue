<script setup lang="ts">
import { CreditCard } from 'lucide-vue-next'

definePageMeta({ layout: 'admin' })
</script>

<template>
  <div class="glass-panel rounded-2xl p-8 max-w-lg mx-auto mt-8 text-center flex flex-col items-center justify-center">
    <div class="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 text-primary">
      <CreditCard class="h-8 w-8" aria-hidden="true" />
    </div>
    <h2 class="text-lg font-semibold mb-2">Halaman Pembayaran Dinonaktifkan</h2>
    <p class="text-sm text-muted-foreground leading-relaxed">
      Fitur pembayaran online saat ini tidak aktif. Pembayaran dilakukan secara manual / langsung demi keamanan dan fleksibilitas transaksi.
    </p>
  </div>
</template>
