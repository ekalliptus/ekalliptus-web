<script setup lang="ts">
interface Props {
  slot?: string
  format?: 'auto' | 'fluid' | 'rectangle' | 'horizontal' | 'vertical'
  layout?: string
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  slot: '',
  format: 'auto',
  layout: undefined,
  className: '',
})

const client = 'ca-pub-9374589831001594'
</script>

<template>
  <div :class="['ad-unit', props.className]">
    <ins
      class="adsbygoogle"
      style="display: block"
      :data-ad-client="client"
      :data-ad-slot="props.slot || undefined"
      :data-ad-format="props.format"
      data-full-width-responsive="true"
      :data-ad-layout="props.layout || undefined"
    />
  </div>
</template>

<style scoped>
.ad-unit {
  min-height: 50px;
  overflow: hidden;
}
.ad-unit ins {
  background: transparent;
}
</style>
