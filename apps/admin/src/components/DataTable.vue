<script setup lang="ts">
interface Props {
  headers?: string[]
  className?: string
}

withDefaults(defineProps<Props>(), {
  headers: undefined,
  className: '',
})
</script>

<template>
  <div :class="['overflow-x-auto', className]">
    <table class="w-full border-collapse text-sm">
      <thead>
        <tr class="border-b border-border text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground [&>th]:pb-3">
          <slot name="headers">
            <th v-for="(header, idx) in headers ?? []" :key="idx">
              {{ header }}
            </th>
          </slot>
        </tr>
      </thead>
      <tbody>
        <slot />
      </tbody>
    </table>
  </div>
</template>
