<script setup lang="ts">
import type { Component } from 'vue'
import { TrendingDown, TrendingUp } from 'lucide-vue-next'

interface Props {
  icon?: Component
  iconColorClass?: string
  value: string | number
  label: string
  change?: string
  trend?: 'up' | 'down' | null
  valueId?: string
}

withDefaults(defineProps<Props>(), {
  icon: undefined,
  iconColorClass: 'text-primary',
  change: undefined,
  trend: null,
  valueId: undefined,
})
</script>

<template>
  <div class="glass-card group relative overflow-hidden rounded-2xl p-6">
    <div class="bg-primary pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-70" />
    <div class="mb-4 flex items-center justify-between">
      <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 transition-transform group-hover:scale-105">
        <slot name="icon">
          <component :is="icon" v-if="icon" :class="['h-6 w-6', iconColorClass]" />
        </slot>
      </div>
      <div
        v-if="change && trend"
        :class="[
          'flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium tabular-nums',
          trend === 'up'
            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
            : 'bg-destructive/10 text-destructive',
        ]"
      >
        <TrendingUp v-if="trend === 'up'" class="h-3.5 w-3.5" />
        <TrendingDown v-else class="h-3.5 w-3.5" />
        <span>{{ change }}</span>
      </div>
    </div>
    <h3 :id="valueId" class="mb-1 text-2xl font-bold tracking-tight tabular-nums">
      {{ value }}
    </h3>
    <p class="text-sm text-muted-foreground">{{ label }}</p>
  </div>
</template>
