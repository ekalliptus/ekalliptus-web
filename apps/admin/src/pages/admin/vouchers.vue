<script setup lang="ts">
import { Ticket } from 'lucide-vue-next'

definePageMeta({ layout: 'admin' })
</script>

<template>
  <div class="glass-panel rounded-2xl p-8 max-w-lg mx-auto mt-8 text-center flex flex-col items-center justify-center">
    <div class="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 text-primary">
      <Ticket class="h-8 w-8" aria-hidden="true" />
    </div>
    <h2 class="text-lg font-semibold mb-2">Voucher &amp; Diskon</h2>
    <p class="text-sm text-muted-foreground leading-relaxed">
      Fitur pembuatan voucher saat ini dinonaktifkan. Seluruh penawaran harga dan promo dikonfigurasi melalui pipeline konsultasi.
    </p>
  </div>
</template>
