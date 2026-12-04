<script setup lang="ts">
import { computed } from 'vue'
import { useHead } from '#imports'
import { ArrowRight, Bell, Check, Clock, Shield, Zap } from 'lucide-vue-next'
import ConsultationDialog from '../../../components/ConsultationDialog.vue'
import Navigation from '../../../components/Navigation.vue'
import { useSiteLocale } from '../../../composables/useSiteLocale'
import { useSiteSeo } from '../../../composables/useSiteSeo'
import { serializeJsonLd } from '../../../lib/article-html'
import { waLink } from '../../../lib/constants'
import { canonicalUrl } from '../../../lib/locale-routing'

const { lp, publicPathname } = useSiteLocale()

const siteUrl = 'https://ekalliptus.com'
const canonical = computed(() => canonicalUrl(publicPathname.value, siteUrl))

useSiteSeo({
  title:
    'Jasa Maintenance Website & Server Bulanan Indonesia | Update, Backup, Monitoring - Ekalliptus',
  description:
    'Jasa maintenance website dan server: update rutin, backup berkala, pemantauan keamanan, dan dukungan teknis sesuai kebutuhan.',
})

const faqs = [
  {
    question: 'Apa saja yang dilakukan dalam maintenance website?',
    answer:
      'Update core/plugin/theme, backup mingguan, monitoring keamanan dan uptime, optimasi performa, fix bug minor, technical support via WhatsApp/email.',
  },
  {
    question: 'Berapa kali backup dilakukan?',
    answer: 'Jadwal dan retensi backup disesuaikan dengan paket dan kebutuhan website.',
  },
  {
    question: 'Apakah termasuk penambahan konten?',
    answer: 'Penambahan konten dapat dimasukkan dalam ruang lingkup paket yang disepakati.',
  },
  {
    question: 'Bagaimana jika website diretas?',
    answer:
      'Penanganan dapat mencakup pemulihan backup, pemeriksaan penyebab, dan penguatan keamanan sesuai ruang lingkup layanan.',
  },
  {
    question: 'Bagaimana ketentuan penghentian layanan?',
    answer: 'Periode layanan dan ketentuan penghentian dicantumkan dalam proposal atau perjanjian.',
  },
  {
    question: 'Maintenance untuk website non-WordPress?',
    answer:
      'Tentu, kami support custom website (Astro, Next.js, Laravel), hosting management, dan database maintenance.',
  },
]

const serviceSchema = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Jasa Maintenance Website Bulanan',
  serviceType: 'Website Maintenance',
  description:
    'Jasa maintenance website bulanan: update, backup berkala, monitoring keamanan, dan technical support untuk WordPress, custom site, dan e-commerce.',
  provider: { '@id': `${siteUrl}#organization` },
  areaServed: { '@type': 'Country', name: 'Indonesia' },
  url: canonical.value,
}))

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.question,
    acceptedAnswer: { '@type': 'Answer', text: f.answer },
  })),
}

const breadcrumbSchema = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
    { '@type': 'ListItem', position: 2, name: 'Website Maintenance', item: canonical.value },
  ],
}))

useHead({
  script: [
    {
      key: 'maintenance-service-schema',
      type: 'application/ld+json',
      innerHTML: () => serializeJsonLd(serviceSchema.value),
    },
    {
      key: 'maintenance-faq-schema',
      type: 'application/ld+json',
      innerHTML: serializeJsonLd(faqSchema),
    },
    {
      key: 'maintenance-breadcrumb-schema',
      type: 'application/ld+json',
      innerHTML: () => serializeJsonLd(breadcrumbSchema.value),
    },
  ],
})

const tools = [
  'UpdraftPlus',
  'Wordfence',
  'Sucuri',
  'Cloudflare',
  'UptimeRobot',
  'GTmetrix',
  'Google Search Console',
  'New Relic',
]

const processSteps = [
  {
    num: 1,
    title: 'Onboarding',
    desc: 'Akses credentials, audit kondisi website, setup monitoring',
  },
  {
    num: 2,
    title: 'Maintenance Rutin',
    desc: 'Update, backup, scan keamanan sesuai jadwal paket',
  },
  {
    num: 3,
    title: 'Monthly Report',
    desc: 'Laporan bulanan: uptime, performance, security status',
  },
  {
    num: 4,
    title: 'On-demand Support',
    desc: 'Respon cepat untuk isu darurat via WhatsApp/email',
  },
]
</script>

<template>
  <div>
    <Navigation />

    <main id="main-content" class="relative z-0 flex min-h-screen flex-col pt-14 sm:pt-16 md:pt-20">
      <div class="container mx-auto max-w-6xl px-4 py-8 sm:py-12">
        <nav class="text-sm mb-6" aria-label="Breadcrumb">
          <NuxtLink :to="lp('/')" class="text-muted-foreground hover:text-foreground">
            Home
          </NuxtLink>
          <span class="mx-2 text-muted-foreground">/</span>
          <span class="text-foreground">Jasa Maintenance Website</span>
        </nav>

        <header class="mb-12 text-center">
          <h1 class="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
            Jasa Maintenance Website Bulanan
          </h1>
          <p
            class="article-intro text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed"
          >
            <strong>Jasa maintenance website</strong> mencakup pembaruan sistem, backup berkala,
            pemantauan keamanan, dan dukungan teknis. Ekalliptus Digital menyediakan maintenance
            untuk WordPress, custom website, dan e-commerce sesuai kebutuhan.
          </p>
        </header>

        <section class="mb-12">
          <h2 class="text-2xl sm:text-3xl font-semibold text-foreground mb-6 text-center">
            Apa yang Anda Dapatkan
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div class="glass-panel rounded-2xl p-5 bg-card/10 border border-border/20">
              <div class="rounded-full bg-primary/10 p-3 w-fit mb-4">
                <Shield class="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <h3 class="text-lg font-semibold text-foreground mb-2">Security Monitoring</h3>
              <p class="text-sm text-muted-foreground">
                Scan malware harian, firewall aktif, dan proteksi brute force.
              </p>
            </div>
            <div class="glass-panel rounded-2xl p-5 bg-card/10 border border-border/20">
              <div class="rounded-full bg-primary/10 p-3 w-fit mb-4">
                <Bell class="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <h3 class="text-lg font-semibold text-foreground mb-2">Uptime Monitoring</h3>
              <p class="text-sm text-muted-foreground">
                Pemantauan membantu mendeteksi gangguan agar dapat ditindaklanjuti.
              </p>
            </div>
            <div class="glass-panel rounded-2xl p-5 bg-card/10 border border-border/20">
              <div class="rounded-full bg-primary/10 p-3 w-fit mb-4">
                <Zap class="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <h3 class="text-lg font-semibold text-foreground mb-2">Performance Opt.</h3>
              <p class="text-sm text-muted-foreground">
                Optimasi bulanan untuk Core Web Vitals dan loading speed.
              </p>
            </div>
            <div class="glass-panel rounded-2xl p-5 bg-card/10 border border-border/20">
              <div class="rounded-full bg-primary/10 p-3 w-fit mb-4">
                <Clock class="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <h3 class="text-lg font-semibold text-foreground mb-2">Backup Rutin</h3>
              <p class="text-sm text-muted-foreground">
                Jadwal dan retensi backup disesuaikan dengan paket.
              </p>
            </div>
          </div>
        </section>

        <section class="mb-12">
          <h2 class="text-2xl sm:text-3xl font-semibold text-foreground mb-6 text-center">
            Pilihan Layanan Maintenance
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="glass-panel rounded-2xl p-6 bg-card/10 border border-border/20">
              <h3 class="text-xl font-bold text-foreground mb-2">Basic</h3>
              <p class="text-sm text-muted-foreground mb-4">Pemeliharaan rutin dasar</p>
              <ul class="space-y-2 text-sm text-muted-foreground">
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  Update core &amp; plugins
                </li>
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  Backup mingguan
                </li>
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  Monitoring uptime
                </li>
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  Support via email
                </li>
              </ul>
            </div>
            <div class="glass-panel neon-border rounded-2xl p-6 bg-card/10">
              <h3 class="text-xl font-bold text-foreground mb-2">Standard</h3>
              <p class="text-sm text-muted-foreground mb-4">Pemantauan dan dukungan tambahan</p>
              <ul class="space-y-2 text-sm text-muted-foreground">
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  Semua paket Basic
                </li>
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  Backup harian
                </li>
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  Security scan harian
                </li>
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  Support WhatsApp
                </li>
              </ul>
            </div>
            <div class="glass-panel rounded-2xl p-6 bg-card/10 border border-border/20">
              <h3 class="text-xl font-bold text-foreground mb-2">Premium</h3>
              <p class="text-sm text-muted-foreground mb-4">
                Ruang lingkup lanjutan sesuai kebutuhan
              </p>
              <ul class="space-y-2 text-sm text-muted-foreground">
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  Semua paket Standard
                </li>
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  5 halaman content/bulan
                </li>
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  Performance optimization
                </li>
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  Prioritas penanganan sesuai kesepakatan
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section class="mb-12">
          <h2 class="text-2xl sm:text-3xl font-semibold text-foreground mb-6 text-center">
            Tools yang Kami Gunakan
          </h2>
          <div class="glass-panel rounded-2xl p-6 bg-card/10 border border-border/20 text-center">
            <div class="flex flex-wrap gap-2 justify-center">
              <span
                v-for="tool in tools"
                :key="tool"
                class="rounded-full bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary"
              >
                {{ tool }}
              </span>
            </div>
          </div>
        </section>

        <section class="mb-12">
          <h2 class="text-2xl sm:text-3xl font-semibold text-foreground mb-6 text-center">
            Proses Kerja
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div
              v-for="step in processSteps"
              :key="step.num"
              class="glass-panel rounded-2xl p-5 bg-card/10 border border-border/20 text-center"
            >
              <div
                class="rounded-full bg-primary text-primary-foreground w-10 h-10 flex items-center justify-center font-bold mx-auto mb-3"
              >
                {{ step.num }}
              </div>
              <h3 class="font-semibold text-foreground mb-2">{{ step.title }}</h3>
              <p class="text-sm text-muted-foreground">{{ step.desc }}</p>
            </div>
          </div>
        </section>

        <section class="mb-12">
          <h2 class="text-2xl sm:text-3xl font-semibold text-foreground mb-6 text-center">FAQ</h2>
          <div class="space-y-3">
            <details
              v-for="(faq, idx) in faqs"
              :key="idx"
              class="glass-panel rounded-2xl p-5 bg-card/10 border border-border/20 group"
            >
              <summary
                class="font-semibold text-foreground cursor-pointer flex items-center justify-between"
              >
                {{ faq.question }}
                <span class="text-primary group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <p class="text-sm text-muted-foreground mt-3">{{ faq.answer }}</p>
            </details>
          </div>
        </section>

        <section class="mb-12">
          <h2 class="text-2xl sm:text-3xl font-semibold text-foreground mb-6 text-center">
            Artikel Terkait
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <NuxtLink
              to="/id/blog/website-maintenance-rutin"
              class="glass-panel rounded-2xl p-6 bg-card/10 border border-border/20 hover:border-primary/30 transition group"
            >
              <h3 class="font-semibold text-foreground mb-2 group-hover:text-primary transition">
                5 Tanda Website Anda Butuh Redesign &amp; Maintenance Rutin
              </h3>
              <p class="text-sm text-muted-foreground">
                Kenali tanda website perlu perhatian sebelum terlambat →
              </p>
            </NuxtLink>
            <NuxtLink
              to="/id/blog/tips-optimasi-website-seo-untuk-umkm"
              class="glass-panel rounded-2xl p-6 bg-card/10 border border-border/20 hover:border-primary/30 transition group"
            >
              <h3 class="font-semibold text-foreground mb-2 group-hover:text-primary transition">
                10 Tips Optimasi Website SEO untuk UMKM
              </h3>
              <p class="text-sm text-muted-foreground">
                Panduan SEO praktis untuk bisnis Anda →
              </p>
            </NuxtLink>
          </div>
        </section>

        <section class="mb-12 text-center">
          <div class="glass-panel neon-border rounded-2xl sm:rounded-3xl p-8 bg-card/5">
            <h2 class="text-2xl sm:text-3xl font-bold text-foreground mb-3">
              Mulai Maintenance Website Anda
            </h2>
            <p class="text-muted-foreground mb-6">
              Jangan tunggu website bermasalah, mulai maintenance rutin sekarang.
            </p>
            <div class="flex flex-col sm:flex-row gap-3 justify-center">
              <NuxtLink
                :to="lp('/order')"
                data-track="order"
                class="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
              >
                Order Sekarang
                <ArrowRight class="h-4 w-4" aria-hidden="true" />
              </NuxtLink>
              <a
                :href="waLink()"
                target="_blank"
                rel="noopener noreferrer"
                data-track="whatsapp"
                class="inline-flex items-center justify-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-card/30"
              >
                WhatsApp Konsultasi
              </a>
            </div>
          </div>
        </section>
      </div>
      <ConsultationDialog />
    </main>
  </div>
</template>
