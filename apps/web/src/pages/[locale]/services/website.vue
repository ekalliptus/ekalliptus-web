<script setup lang="ts">
import { computed } from 'vue'
import { useHead } from '#imports'
import { ArrowRight, Check, Code, Globe, Shield, Zap } from 'lucide-vue-next'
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
    'Jasa Pembuatan Website Profesional Indonesia | Company Profile, E-commerce, Landing Page - Ekalliptus',
  description:
    'Jasa pembuatan website profesional di Indonesia: company profile, e-commerce, landing page, dan web app custom sesuai kebutuhan bisnis.',
})

const faqs = [
  {
    question: 'Bagaimana biaya pembuatan website ditentukan?',
    answer:
      'Biaya ditentukan berdasarkan ruang lingkup, fitur, integrasi, dan kebutuhan pengelolaan. Rincian dicantumkan dalam proposal.',
  },
  {
    question: 'Berapa lama proses pembuatan website?',
    answer:
      'Jadwal bergantung pada ruang lingkup, kesiapan konten, integrasi, dan proses revisi yang disepakati.',
  },
  {
    question: 'Apakah website mobile-friendly?',
    answer:
      'Ya, semua website kami responsif dan dioptimasi untuk mobile, tablet, dan desktop secara default.',
  },
  {
    question: 'Apakah termasuk SEO optimization?',
    answer:
      'Ya, basic SEO (meta tags, sitemap, robots.txt, schema markup, performance) sudah included dalam paket.',
  },
  {
    question: 'Apakah ada dukungan setelah peluncuran?',
    answer: 'Ketentuan perbaikan bug dan maintenance dicantumkan dalam proposal proyek.',
  },
  {
    question: 'Bisa request fitur custom?',
    answer:
      'Tentu. Setiap project bisa di-customize sesuai kebutuhan bisnis Anda. Konsultasi gratis untuk diskusi requirement.',
  },
]

const serviceSchema = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Jasa Pembuatan Website Profesional',
  serviceType: 'Web Development',
  description:
    'Jasa pembuatan website profesional, company profile, e-commerce, landing page, dan web application custom di Indonesia.',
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
    { '@type': 'ListItem', position: 2, name: 'Website Development', item: canonical.value },
  ],
}))

useHead({
  script: [
    {
      key: 'website-service-schema',
      type: 'application/ld+json',
      innerHTML: () => serializeJsonLd(serviceSchema.value),
    },
    {
      key: 'website-faq-schema',
      type: 'application/ld+json',
      innerHTML: serializeJsonLd(faqSchema),
    },
    {
      key: 'website-breadcrumb-schema',
      type: 'application/ld+json',
      innerHTML: () => serializeJsonLd(breadcrumbSchema.value),
    },
  ],
})

const techStack = [
  'Astro',
  'Next.js',
  'React',
  'Tailwind CSS',
  'TypeScript',
  'Node.js',
  'PHP Laravel',
  'WordPress',
  'Supabase',
  'PostgreSQL',
]

const processSteps = [
  { num: 1, title: 'Konsultasi', desc: 'Diskusi kebutuhan dan target bisnis Anda' },
  { num: 2, title: 'Design Mockup', desc: 'Wireframe & UI/UX design dengan revisi gratis' },
  { num: 3, title: 'Development', desc: 'Coding dan testing sampai siap launch' },
  { num: 4, title: 'Launch', desc: 'Deploy dan serah terima sesuai ruang lingkup' },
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
          <span class="text-foreground">Jasa Pembuatan Website</span>
        </nav>

        <header class="mb-12 text-center">
          <h1 class="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
            Jasa Pembuatan Website Profesional Indonesia
          </h1>
          <p
            class="article-intro text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed"
          >
            <strong>Jasa pembuatan website</strong> membantu bisnis membangun situs sesuai
            kebutuhan. Ekalliptus Digital mengembangkan company profile, e-commerce, landing page,
            dan web application custom untuk bisnis di Indonesia.
          </p>
        </header>

        <section class="mb-12">
          <h2 class="text-2xl sm:text-3xl font-semibold text-foreground mb-6 text-center">
            Apa yang Anda Dapatkan
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div class="glass-panel rounded-2xl p-5 bg-card/10 border border-border/20">
              <div class="rounded-full bg-primary/10 p-3 w-fit mb-4">
                <Globe class="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <h3 class="text-lg font-semibold text-foreground mb-2">Responsive Design</h3>
              <p class="text-sm text-muted-foreground">
                Tampilan optimal di semua perangkat: mobile, tablet, dan desktop.
              </p>
            </div>
            <div class="glass-panel rounded-2xl p-5 bg-card/10 border border-border/20">
              <div class="rounded-full bg-primary/10 p-3 w-fit mb-4">
                <Zap class="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <h3 class="text-lg font-semibold text-foreground mb-2">Fast Loading</h3>
              <p class="text-sm text-muted-foreground">
                Performa tinggi dengan optimasi Core Web Vitals dan CDN global.
              </p>
            </div>
            <div class="glass-panel rounded-2xl p-5 bg-card/10 border border-border/20">
              <div class="rounded-full bg-primary/10 p-3 w-fit mb-4">
                <Code class="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <h3 class="text-lg font-semibold text-foreground mb-2">SEO Ready</h3>
              <p class="text-sm text-muted-foreground">
                Schema markup, sitemap, dan meta tags built-in untuk ranking Google.
              </p>
            </div>
            <div class="glass-panel rounded-2xl p-5 bg-card/10 border border-border/20">
              <div class="rounded-full bg-primary/10 p-3 w-fit mb-4">
                <Shield class="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <h3 class="text-lg font-semibold text-foreground mb-2">Secure &amp; Reliable</h3>
              <p class="text-sm text-muted-foreground">
                SSL, backup berkala, dan pemantauan keamanan sesuai kebutuhan proyek.
              </p>
            </div>
          </div>
        </section>

        <section class="mb-12">
          <h2 class="text-2xl sm:text-3xl font-semibold text-foreground mb-6 text-center">
            Pilihan Layanan Website
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="glass-panel rounded-2xl p-6 bg-card/10 border border-border/20">
              <h3 class="text-xl font-bold text-foreground mb-2">Landing Page</h3>
              <p class="text-sm text-muted-foreground mb-4">
                Untuk kampanye dan penawaran terfokus
              </p>
              <ul class="space-y-2 text-sm text-muted-foreground">
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  Single page focused
                </li>
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  Lead capture form
                </li>
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  Mobile-optimized
                </li>
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  3-7 hari pengerjaan
                </li>
              </ul>
            </div>
            <div class="glass-panel neon-border rounded-2xl p-6 bg-card/10">
              <h3 class="text-xl font-bold text-foreground mb-2">Company Profile</h3>
              <p class="text-sm text-muted-foreground mb-4">Untuk profil dan informasi bisnis</p>
              <ul class="space-y-2 text-sm text-muted-foreground">
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  5-10 halaman
                </li>
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  Opsi domain dan hosting dibahas dalam proposal
                </li>
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  Basic SEO + Analytics
                </li>
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  7-14 hari pengerjaan
                </li>
              </ul>
            </div>
            <div class="glass-panel rounded-2xl p-6 bg-card/10 border border-border/20">
              <h3 class="text-xl font-bold text-foreground mb-2">E-Commerce</h3>
              <p class="text-sm text-muted-foreground mb-4">Untuk katalog dan transaksi daring</p>
              <ul class="space-y-2 text-sm text-muted-foreground">
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  Product catalog &amp; cart
                </li>
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  Payment gateway integration
                </li>
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  Stock management
                </li>
                <li class="flex gap-2">
                  <Check class="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                  14-21 hari pengerjaan
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section class="mb-12">
          <h2 class="text-2xl sm:text-3xl font-semibold text-foreground mb-6 text-center">
            Teknologi yang Kami Gunakan
          </h2>
          <div class="glass-panel rounded-2xl p-6 bg-card/10 border border-border/20 text-center">
            <p class="text-muted-foreground mb-4">
              Stack modern untuk performa &amp; maintainability terbaik:
            </p>
            <div class="flex flex-wrap gap-2 justify-center">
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
            Panduan &amp; Artikel Terkait
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <NuxtLink
              to="/id/blog/harga-jasa-ui-ux-design-indonesia"
              class="glass-panel rounded-2xl p-6 bg-card/10 border border-border/20 hover:border-primary/30 transition group"
            >
              <h3 class="font-semibold text-foreground mb-2 group-hover:text-primary transition">
                Panduan Harga Jasa UI/UX Design
              </h3>
              <p class="text-sm text-muted-foreground">
                Estimasi biaya wireframe, mockup Figma, dan prototype →
              </p>
            </NuxtLink>
            <NuxtLink
              to="/id/blog/perbedaan-wireframe-mockup-prototype"
              class="glass-panel rounded-2xl p-6 bg-card/10 border border-border/20 hover:border-primary/30 transition group"
            >
              <h3 class="font-semibold text-foreground mb-2 group-hover:text-primary transition">
                Wireframe vs Mockup vs Prototype
              </h3>
              <p class="text-sm text-muted-foreground">
                Tahapan desain aplikasi sebelum masuk ke proses coding →
              </p>
            </NuxtLink>
            <NuxtLink
              to="/id/blog/biaya-redesign-website-dan-aplikasi"
              class="glass-panel rounded-2xl p-6 bg-card/10 border border-border/20 hover:border-primary/30 transition group"
            >
              <h3 class="font-semibold text-foreground mb-2 group-hover:text-primary transition">
                Estimasi Biaya Redesign Website
              </h3>
              <p class="text-sm text-muted-foreground">
                Panduan upgrade visual dan optimasi performa web lama →
              </p>
            </NuxtLink>
          </div>
        </section>

        <section class="mb-12 text-center">
          <div class="glass-panel neon-border rounded-2xl sm:rounded-3xl p-8 bg-card/5">
            <h2 class="text-2xl sm:text-3xl font-bold text-foreground mb-3">
              Siap Memulai Project Website Anda?
            </h2>
            <p class="text-muted-foreground mb-6">
              Diskusikan kebutuhan untuk mendapatkan proposal sesuai ruang lingkup.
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
