<script setup lang="ts">
import { computed } from 'vue'
import { useHead } from '#imports'
import { ArrowRight, Award, Clock, Heart, Users } from 'lucide-vue-next'
import JsonLd from '../../components/JsonLd.vue'
import Navigation from '../../components/Navigation.vue'
import { useSiteLocale } from '../../composables/useSiteLocale'
import { useSiteSeo } from '../../composables/useSiteSeo'
import { serializeJsonLd } from '../../lib/article-html'
import { BUSINESS_EMAIL, WA_DISPLAY_PHONE, waLink } from '../../lib/constants'
import { canonicalUrl } from '../../lib/locale-routing'

const { t, lp, publicPathname } = useSiteLocale()

const siteUrl = 'https://ekalliptus.com'
const canonical = computed(() => canonicalUrl(publicPathname.value, siteUrl))

useSiteSeo({
  title: 'Tentang Ekalliptus Digital | Layanan Digital Indonesia',
  description:
    'Profil Ekalliptus Digital, penyedia layanan website, aplikasi mobile, WordPress, UI/UX, dan maintenance untuk bisnis di Indonesia.',
})

const aboutSchema = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  url: canonical.value,
  name: 'Tentang Ekalliptus Digital',
  description: 'Profil Ekalliptus Digital, penyedia layanan digital untuk bisnis di Indonesia.',
  mainEntity: { '@id': `${siteUrl}#organization` },
}))

const breadcrumbSchema = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
    { '@type': 'ListItem', position: 2, name: 'Tentang', item: canonical.value },
  ],
}))

useHead({
  script: [
    {
      key: 'about-schema',
      type: 'application/ld+json',
      innerHTML: () => serializeJsonLd(aboutSchema.value),
    },
    {
      key: 'about-breadcrumb-schema',
      type: 'application/ld+json',
      innerHTML: () => serializeJsonLd(breadcrumbSchema.value),
    },
  ],
})

const techStack = [
  'Astro',
  'Next.js',
  'React',
  'Vue.js',
  'React Native',
  'Flutter',
  'TypeScript',
  'Node.js',
  'PHP Laravel',
  'WordPress',
  'WooCommerce',
  'Tailwind CSS',
  'Figma',
  'Supabase',
  'PostgreSQL',
  'MySQL',
  'Cloudflare Workers',
  'Vercel',
  'Adobe Premiere',
  'After Effects',
]

const serviceLinks = [
  { key: 'websiteDevelopment', href: '/services/website' },
  { key: 'mobileAppDevelopment', href: '/services/mobile-app' },
  { key: 'websiteMaintenance', href: '/services/maintenance' },
] as const
</script>

<template>
  <div>
    <JsonLd />
    <Navigation />

    <main id="main-content" class="relative z-0 flex min-h-screen flex-col pt-14 sm:pt-16 md:pt-20">
      <div class="container mx-auto max-w-5xl px-4 py-8 sm:py-12">
        <nav class="text-sm mb-6" aria-label="Breadcrumb">
          <NuxtLink :to="lp('/')" class="text-muted-foreground hover:text-foreground">
            Home
          </NuxtLink>
          <span class="mx-2 text-muted-foreground">/</span>
          <span class="text-foreground">Tentang</span>
        </nav>

        <header class="text-center mb-12">
          <h1 class="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
            Tentang Ekalliptus Digital
          </h1>
          <p
            class="article-intro text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed"
          >
            <strong>Ekalliptus Digital</strong> menyediakan layanan pembuatan website, aplikasi
            mobile, serta maintenance server dan web untuk bisnis di Indonesia.
          </p>
        </header>

        <section class="mb-12">
          <h2 class="text-2xl sm:text-3xl font-semibold text-foreground mb-6 text-center">
            Sejarah Kami
          </h2>
          <div class="glass-panel rounded-2xl p-6 sm:p-8 bg-card/10 border border-border/20">
            <ol class="space-y-6">
              <li class="flex gap-4">
                <span
                  class="shrink-0 mt-1 inline-flex h-9 min-w-9 items-center justify-center rounded-full bg-primary/10 px-2 text-sm font-semibold text-primary"
                >
                  2021
                </span>
                <div>
                  <h3 class="font-semibold text-foreground">ANRAVT mulai beroperasi</h3>
                  <p class="text-sm text-muted-foreground leading-relaxed">
                    Pada September 2021, bisnis ini memulai layanan pengembangan digital dengan nama
                    ANRAVT.
                  </p>
                </div>
              </li>
              <li class="flex gap-4">
                <span
                  class="shrink-0 mt-1 inline-flex h-9 min-w-9 items-center justify-center rounded-full bg-primary/10 px-2 text-sm font-semibold text-primary"
                >
                  2025
                </span>
                <div>
                  <h3 class="font-semibold text-foreground">
                    Rebranding menjadi Ekalliptus Digital
                  </h3>
                  <p class="text-sm text-muted-foreground leading-relaxed">
                    Nama layanan berganti menjadi Ekalliptus Digital, dan domain ekalliptus.com
                    terdaftar pada 3 Desember 2025. Layanan dan hubungan klien berlanjut tanpa
                    terputus; rebranding tidak mengubah sejarah bisnis yang telah berjalan sejak
                    2021.
                  </p>
                </div>
              </li>
              <li class="flex gap-4">
                <span
                  class="shrink-0 mt-1 inline-flex h-9 min-w-9 items-center justify-center rounded-full bg-primary/10 px-2 text-sm font-semibold text-primary"
                >
                  2026
                </span>
                <div>
                  <h3 class="font-semibold text-foreground">Situs ekalliptus.com aktif</h3>
                  <p class="text-sm text-muted-foreground leading-relaxed">
                    Website ini menjadi kanal utama informasi layanan, artikel, dan pemesanan untuk
                    bisnis di Indonesia.
                  </p>
                </div>
              </li>
            </ol>
          </div>
        </section>

        <section class="mb-12">
          <h2 class="text-2xl sm:text-3xl font-semibold text-foreground mb-6 text-center">
            Misi Kami
          </h2>
          <div class="glass-panel rounded-2xl p-6 sm:p-8 bg-card/10 border border-border/20">
            <p class="text-muted-foreground leading-relaxed text-base sm:text-lg">
              Membantu UMKM dan bisnis Indonesia membangun kehadiran digital dengan teknologi yang
              sesuai kebutuhan. Ruang lingkup, jadwal, dan biaya dibahas dalam proposal proyek.
            </p>
          </div>
        </section>

        <section class="mb-12">
          <h2 class="text-2xl sm:text-3xl font-semibold text-foreground mb-6 text-center">
            Apa yang Membedakan Kami
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="glass-panel rounded-2xl p-5 bg-card/10 border border-border/20">
              <div class="rounded-full bg-primary/10 p-3 w-fit mb-3">
                <Award class="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <h3 class="text-lg font-semibold text-foreground mb-2">
                Komunikasi dalam Bahasa Indonesia
              </h3>
              <p class="text-sm text-muted-foreground">
                Diskusi kebutuhan dan perkembangan proyek dilakukan melalui kanal komunikasi yang
                disepakati.
              </p>
            </div>
            <div class="glass-panel rounded-2xl p-5 bg-card/10 border border-border/20">
              <div class="rounded-full bg-primary/10 p-3 w-fit mb-3">
                <Users class="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <h3 class="text-lg font-semibold text-foreground mb-2">Layanan Nasional</h3>
              <p class="text-sm text-muted-foreground">
                Layanan tersedia bagi bisnis di Indonesia melalui komunikasi dan pengerjaan jarak
                jauh.
              </p>
            </div>
            <div class="glass-panel rounded-2xl p-5 bg-card/10 border border-border/20">
              <div class="rounded-full bg-primary/10 p-3 w-fit mb-3">
                <Clock class="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <h3 class="text-lg font-semibold text-foreground mb-2">Dukungan Proyek</h3>
              <p class="text-sm text-muted-foreground">
                Ketentuan revisi, perbaikan bug, dan maintenance dicantumkan dalam proposal proyek.
              </p>
            </div>
            <div class="glass-panel rounded-2xl p-5 bg-card/10 border border-border/20">
              <div class="rounded-full bg-primary/10 p-3 w-fit mb-3">
                <Heart class="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <h3 class="text-lg font-semibold text-foreground mb-2">Harga Transparan</h3>
              <p class="text-sm text-muted-foreground">
                Tidak ada biaya tersembunyi. Semua scope, timeline, dan deliverable tertulis hitam
                di atas putih sejak awal.
              </p>
            </div>
          </div>
        </section>

        <section class="mb-12">
          <h2 class="text-2xl sm:text-3xl font-semibold text-foreground mb-6 text-center">
            Keahlian Kami
          </h2>
          <div class="glass-panel rounded-2xl p-6 bg-card/10 border border-border/20">
            <p class="text-muted-foreground mb-4">Stack teknologi yang kami kuasai dan gunakan:</p>
            <div class="flex flex-wrap gap-2">
              <span
                v-for="tech in techStack"
                :key="tech"
                class="rounded-full bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary"
              >
                {{ tech }}
              </span>
            </div>
          </div>
        </section>

        <section class="mb-12">
          <h2 class="text-2xl sm:text-3xl font-semibold text-foreground mb-6 text-center">
            Hubungi Kami
          </h2>
          <div class="glass-panel rounded-2xl p-6 bg-card/10 border border-border/20">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 class="font-semibold text-foreground mb-3">Wilayah Layanan</h3>
                <p class="text-sm text-muted-foreground">Indonesia</p>
              </div>
              <div>
                <h3 class="font-semibold text-foreground mb-3">Kontak</h3>
                <ul class="space-y-1 text-sm text-muted-foreground">
                  <li>
                    <strong>Email:</strong>
                    {{ ' ' }}
                    <a :href="`mailto:${BUSINESS_EMAIL}`" class="text-primary hover:underline">
                      {{ BUSINESS_EMAIL }}
                    </a>
                  </li>
                  <li>
                    <strong>WhatsApp:</strong>
                    {{ ' ' }}
                    <a
                      :href="waLink()"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="text-primary hover:underline"
                    >
                      {{ WA_DISPLAY_PHONE }}
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section class="mb-12">
          <h2 class="text-2xl sm:text-3xl font-semibold text-foreground mb-6 text-center">
            Layanan Kami
          </h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
            <NuxtLink
              v-for="service in serviceLinks"
              :key="service.key"
              :to="lp(service.href)"
              class="glass-panel rounded-xl p-4 bg-card/10 border border-border/20 hover:border-primary/30 transition text-center group"
            >
              <span
                class="text-sm font-medium text-foreground group-hover:text-primary transition"
              >
                {{ t(`services.cards.${service.key}.title`) }}
              </span>
            </NuxtLink>
          </div>
        </section>

        <section class="text-center">
          <NuxtLink
            :to="lp('/order')"
            class="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
          >
            Mulai Project Anda
            <ArrowRight class="h-4 w-4" aria-hidden="true" />
          </NuxtLink>
        </section>
      </div>
    </main>
  </div>
</template>
