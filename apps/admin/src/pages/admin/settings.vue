<script setup lang="ts">
import { CreditCard, MessageSquare, ShieldCheck } from 'lucide-vue-next'

definePageMeta({ layout: 'admin' })

const cards = [
  {
    href: '/admin/payments/gateways',
    icon: CreditCard,
    title: 'Payment Gateways',
    desc: 'Konfigurasi Midtrans, Pakasir, biaya, dan dukungan QR.',
  },
  {
    href: '/admin/consultations',
    icon: MessageSquare,
    title: 'Consultations',
    desc: 'Tinjau handoff pengunjung dan balasan admin.',
  },
  {
    href: null,
    icon: ShieldCheck,
    title: 'Session',
    desc: 'Hook auth admin siap untuk lapisan identitas produksi Anda.',
  },
]
</script>

<template>
  <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
    <template v-for="(c, idx) in cards" :key="idx">
      <NuxtLink
        v-if="c.href"
        :to="c.href"
        class="glass-panel relative overflow-hidden rounded-2xl p-5 transition hover:-translate-y-0.5 hover:bg-accent/40 cursor-interactive block"
      >
        <div class="bg-primary pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-70" />
        <div class="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
          <component :is="c.icon" class="h-5 w-5 text-primary" aria-hidden="true" />
        </div>
        <h2 class="mb-1 font-semibold">{{ c.title }}</h2>
        <p class="text-sm text-muted-foreground">{{ c.desc }}</p>
      </NuxtLink>

      <div v-else class="glass-panel relative overflow-hidden rounded-2xl p-5">
        <div class="bg-primary pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-70" />
        <div class="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
          <component :is="c.icon" class="h-5 w-5 text-primary" aria-hidden="true" />
        </div>
        <h2 class="mb-1 font-semibold">{{ c.title }}</h2>
        <p class="text-sm text-muted-foreground">{{ c.desc }}</p>
      </div>
    </template>
  </div>
</template>
