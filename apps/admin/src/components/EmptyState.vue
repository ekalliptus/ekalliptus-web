<script setup lang="ts">
import type { Component } from 'vue'

interface Props {
  icon?: Component
  title: string
  description?: string
  ctaLabel?: string
  ctaHref?: string
}

withDefaults(defineProps<Props>(), {
  icon: undefined,
  description: undefined,
  ctaLabel: undefined,
  ctaHref: undefined,
})
</script>

<template>
  <div class="flex flex-col items-center justify-center text-center py-12 px-6">
    <div
      v-if="icon || $slots.icon"
      class="h-12 w-12 rounded-full bg-muted/40 flex items-center justify-center mb-4"
    >
      <slot name="icon">
        <component :is="icon" v-if="icon" class="h-6 w-6 text-muted-foreground" />
      </slot>
    </div>
    <h3 class="text-base font-semibold mb-1">{{ title }}</h3>
    <p v-if="description" class="text-sm text-muted-foreground max-w-sm">
      {{ description }}
    </p>
    <NuxtLink
      v-if="ctaLabel && ctaHref"
      :to="ctaHref"
      class="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition"
    >
      {{ ctaLabel }}
    </NuxtLink>
  </div>
</template>
