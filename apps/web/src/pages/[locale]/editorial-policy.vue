<script setup lang="ts">
import Navigation from '../../components/Navigation.vue'
import { useSiteSeo } from '../../composables/useSiteSeo'
import { BUSINESS_EMAIL } from '../../lib/constants'

useSiteSeo({
  title: 'Kebijakan Editorial | Ekalliptus Digital',
  description: 'Prinsip penulisan, pemeriksaan, pembaruan, dan koreksi konten Ekalliptus Digital.',
})
</script>

<template>
  <div>
    <Navigation />

    <main id="main-content" class="relative z-0 flex min-h-screen flex-col pt-14 sm:pt-16 md:pt-20">
      <div class="container mx-auto max-w-4xl px-4 py-8 sm:py-12">
        <article class="glass-panel rounded-2xl p-5 sm:p-8 prose prose-invert max-w-none">
          <h1>Kebijakan Editorial</h1>
          <p>
            Konten Ekalliptus Digital ditulis dan diterbitkan atas nama organisasi, tanpa
            mencantumkan identitas individu yang tidak dapat diverifikasi.
          </p>
          <h2>Standar konten</h2>
          <p>
            Kami mengutamakan informasi yang relevan, jelas, dan sesuai dengan layanan serta
            pengalaman organisasi. Klaim faktual diperiksa terhadap sumber yang tersedia sebelum
            publikasi.
          </p>
          <h2>Peninjauan dan pembaruan</h2>
          <p>
            Artikel ditinjau oleh tim editorial Ekalliptus Digital. Konten dapat diperbarui saat
            informasi, praktik, atau layanan berubah. Tanggal pembaruan ditampilkan pada artikel
            bila tersedia.
          </p>
          <h2>Koreksi</h2>
          <p>
            Kesalahan substantif diperbaiki setelah teridentifikasi. Permintaan koreksi dapat
            dikirim ke
            <a :href="`mailto:${BUSINESS_EMAIL}`">{{ BUSINESS_EMAIL }}</a>
            dengan URL dan rincian yang perlu diperiksa.
          </p>
          <h2>Komersial</h2>
          <p>
            Blog dapat membahas layanan yang disediakan Ekalliptus Digital. Isi editorial tidak
            menjamin hasil tertentu dan tidak menggantikan konsultasi untuk kebutuhan spesifik.
          </p>
        </article>
      </div>
    </main>
  </div>
</template>
