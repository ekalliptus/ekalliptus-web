<script setup lang="ts">
import { computed } from 'vue'
import { clearError } from '#imports'
import { ArrowRight } from 'lucide-vue-next'
import Footer from './components/Footer.vue'
import Navigation from './components/Navigation.vue'
import { useSiteSeo } from './composables/useSiteSeo'

const props = defineProps<{
  error?: {
    statusCode?: number
    statusMessage?: string
  }
}>()

const statusCode = computed(() => props.error?.statusCode || 404)
const isNotFound = computed(() => statusCode.value === 404)

const heading = computed(() =>
  isNotFound.value ? 'Halaman Tidak Ditemukan' : 'Terjadi Kesalahan',
)

const descriptionText = computed(() =>
  isNotFound.value
    ? 'Maaf, halaman yang Anda cari tidak ada atau telah dipindahkan.'
    : 'Maaf, layanan sedang mengalami gangguan sementara. Silakan muat ulang halaman atau kembali ke beranda.',
)

useSiteSeo({
  title: () =>
    isNotFound.value
      ? '404 - Halaman Tidak Ditemukan | Ekalliptus Digital'
      : `${statusCode.value} - Terjadi Kesalahan | Ekalliptus Digital`,
  description: () => descriptionText.value,
  langOverride: 'id',
  dirOverride: 'ltr',
  noindex: true,
})

function handleGoHome() {
  void clearError({ redirect: '/id' })
}
</script>

<template>
  <div class="bg-background text-foreground antialiased min-h-screen">
    <Navigation />

    <main
      id="main-content"
      class="relative z-0 flex min-h-screen flex-col items-center justify-center pt-14 sm:pt-16 md:pt-20 px-4"
    >
      <div class="text-center max-w-md">
        <p class="text-8xl sm:text-9xl font-bold text-primary/20 mb-4">{{ statusCode }}</p>
        <h1 class="text-2xl sm:text-3xl font-bold text-foreground mb-3">
          {{ heading }}
        </h1>
        <p class="text-muted-foreground mb-8 text-sm sm:text-base">
          {{ descriptionText }}
        </p>
        <NuxtLink
          to="/id"
          class="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3.5 font-semibold text-primary-foreground transition hover:bg-primary/90 active:bg-primary/80 min-h-[44px]"
          @click.prevent="handleGoHome"
        >
          Kembali ke Beranda
          <ArrowRight class="h-5 w-5" aria-hidden="true" />
        </NuxtLink>
      </div>
    </main>

    <Footer />
  </div>
</template>
