<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    src: string
    alt: string
    width?: number | string
    height?: number | string
    loading?: 'lazy' | 'eager'
    fetchpriority?: 'high' | 'low' | 'auto'
    decoding?: 'async' | 'sync' | 'auto'
    fallbackSrc?: string
    wrapperClass?: string
    imgClass?: string
    imgId?: string
    parallax?: boolean
  }>(),
  {
    loading: 'lazy',
    decoding: 'async',
    parallax: false,
  },
)

const imgRef = ref<HTMLImageElement | null>(null)
const currentSrc = ref(props.src)
const loaded = ref(false)
const failed = ref(false)
const hasMounted = ref(false)
const fallbackApplied = ref(false)

async function markLoadedWhenReady() {
  const el = imgRef.value
  if (!el) return
  if (el.complete && el.naturalWidth > 0) {
    try {
      if (typeof el.decode === 'function') {
        await el.decode()
      }
    } catch {
      // Ignore decode rejection for decoded SVG/cached assets
    }
    loaded.value = true
  }
}

watch(
  () => props.src,
  async (nextSrc) => {
    fallbackApplied.value = false
    failed.value = false
    currentSrc.value = nextSrc
    await nextTick()
    const el = imgRef.value
    if (el && el.complete && el.naturalWidth > 0) {
      await markLoadedWhenReady()
    } else {
      loaded.value = false
    }
  },
)

onMounted(() => {
  hasMounted.value = true
  void markLoadedWhenReady()
})

async function handleLoad() {
  const el = imgRef.value
  if (el && typeof el.decode === 'function') {
    try {
      await el.decode()
    } catch {
      // Decode errors are non-fatal once image load fired
    }
  }
  loaded.value = true
}

function handleError() {
  if (props.fallbackSrc && !fallbackApplied.value && currentSrc.value !== props.fallbackSrc) {
    fallbackApplied.value = true
    currentSrc.value = props.fallbackSrc
    return
  }
  failed.value = true
  loaded.value = true
}
</script>

<template>
  <span
    class="smooth-img-shell"
    :class="[wrapperClass, { 'is-loaded': loaded, 'is-lazy': loading === 'lazy', 'is-failed': failed }]"
  >
    <span class="smooth-img-shimmer" :class="{ 'is-done': loaded }" aria-hidden="true" />
    <img
      ref="imgRef"
      :id="imgId"
      :src="currentSrc"
      :alt="alt"
      :width="width"
      :height="height"
      :loading="loading"
      :fetchpriority="fetchpriority"
      :decoding="decoding"
      class="smooth-img-el"
      :class="[
        imgClass,
        {
          'is-loaded': loaded,
          'is-pending-reveal': hasMounted && !loaded,
          'portfolio-parallax-img': parallax,
        },
      ]"
      @load="handleLoad"
      @error="handleError"
    />
  </span>
</template>
