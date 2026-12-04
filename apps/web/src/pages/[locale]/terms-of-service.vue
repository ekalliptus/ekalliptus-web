<script setup lang="ts">
import { computed } from 'vue'
import Navigation from '../../components/Navigation.vue'
import { useSiteLocale } from '../../composables/useSiteLocale'
import { useSiteSeo } from '../../composables/useSiteSeo'
import { BUSINESS_EMAIL } from '../../lib/constants'

const { t } = useSiteLocale()

useSiteSeo({
  title: computed(() => `${t('termsOfService.title')} | Ekalliptus Digital`),
  description:
    'Syarat penggunaan situs dan layanan digital Ekalliptus, termasuk ruang lingkup proyek, pembayaran, hak kekayaan intelektual, dan tanggung jawab.',
})
</script>

<template>
  <div>
    <Navigation />

    <main id="main-content" class="relative z-0 flex min-h-screen flex-col pt-14 sm:pt-16 md:pt-20">
      <div class="container mx-auto px-4 py-8 sm:py-12 max-w-4xl">
        <article
          class="glass-panel rounded-2xl sm:rounded-3xl p-5 sm:p-8 prose prose-invert max-w-none"
        >
          <h1 class="text-2xl sm:text-3xl font-bold text-foreground mb-2">
            {{ t('termsOfService.title') }}
          </h1>
          <p class="text-muted-foreground mb-8">
            {{ t('termsOfService.lastUpdated').replace('{date}', '17 Maret 2026') }}
          </p>

          <section class="space-y-6">
            <h2 class="text-xl font-semibold text-foreground">
              {{ t('termsOfService.sections.agreement.title') }}
            </h2>
            <p class="text-muted-foreground">
              {{ t('termsOfService.sections.agreement.content') }}
            </p>
            <p class="text-muted-foreground">
              {{ t('termsOfService.sections.agreement.content2') }}
            </p>

            <h2 class="text-xl font-semibold text-foreground">
              {{ t('termsOfService.sections.description.title') }}
            </h2>
            <p class="text-muted-foreground">
              {{ t('termsOfService.sections.description.content') }}
            </p>

            <h2 class="text-xl font-semibold text-foreground">
              {{ t('termsOfService.sections.userResponsibilities.title') }}
            </h2>
            <p class="text-muted-foreground">
              {{ t('termsOfService.sections.userResponsibilities.content') }}
            </p>

            <h2 class="text-xl font-semibold text-foreground">
              {{ t('termsOfService.sections.paymentTerms.title') }}
            </h2>
            <h3 class="text-lg font-medium text-foreground">
              {{ t('termsOfService.sections.paymentTerms.fees.title') }}
            </h3>
            <p class="text-muted-foreground">
              {{ t('termsOfService.sections.paymentTerms.fees.content') }}
            </p>

            <h2 class="text-xl font-semibold text-foreground">Intellectual Property</h2>
            <p class="text-muted-foreground">
              All content, designs, and code produced by Ekalliptus Digital remain our intellectual
              property until full payment is received. Upon completion of payment, clients receive
              full ownership rights to their specific project deliverables.
            </p>

            <h2 class="text-xl font-semibold text-foreground">Limitation of Liability</h2>
            <p class="text-muted-foreground">
              Ekalliptus Digital shall not be liable for any indirect, incidental, special,
              consequential, or punitive damages resulting from your use of our services.
            </p>

            <h2 class="text-xl font-semibold text-foreground">Contact</h2>
            <p class="text-muted-foreground">
              For questions about these Terms, please contact us at
              <a :href="`mailto:${BUSINESS_EMAIL}`" class="text-primary hover:underline">
                {{ BUSINESS_EMAIL }}
              </a>
            </p>
          </section>
        </article>
      </div>
    </main>
  </div>
</template>
