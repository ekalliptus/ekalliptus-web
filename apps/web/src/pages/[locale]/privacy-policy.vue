<script setup lang="ts">
import { computed } from 'vue'
import Navigation from '../../components/Navigation.vue'
import { useSiteLocale } from '../../composables/useSiteLocale'
import { useSiteSeo } from '../../composables/useSiteSeo'
import { BUSINESS_EMAIL } from '../../lib/constants'

const { t } = useSiteLocale()

useSiteSeo({
  title: computed(() => `${t('privacyPolicy.title')} | Ekalliptus Digital`),
  description:
    'Kebijakan privasi Ekalliptus Digital tentang data yang dikirim melalui situs, penggunaan data, keamanan, dan cara menghubungi kami.',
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
            {{ t('privacyPolicy.title') }}
          </h1>
          <p class="text-muted-foreground mb-8">
            {{ t('privacyPolicy.lastUpdated').replace('{date}', '17 Maret 2026') }}
          </p>

          <section class="space-y-6">
            <h2 class="text-xl font-semibold text-foreground">
              {{ t('privacyPolicy.sections.introduction.title') }}
            </h2>
            <p class="text-muted-foreground">
              {{ t('privacyPolicy.sections.introduction.content') }}
            </p>
            <p class="text-muted-foreground">
              {{ t('privacyPolicy.sections.introduction.content2') }}
            </p>

            <h2 class="text-xl font-semibold text-foreground">
              {{ t('privacyPolicy.sections.informationWeCollect.title') }}
            </h2>
            <h3 class="text-lg font-medium text-foreground">
              {{ t('privacyPolicy.sections.informationWeCollect.personalInfo.title') }}
            </h3>
            <p class="text-muted-foreground">
              {{ t('privacyPolicy.sections.informationWeCollect.personalInfo.content') }}
            </p>

            <h2 class="text-xl font-semibold text-foreground">
              {{ t('privacyPolicy.sections.howWeUseInformation.title') }}
            </h2>
            <p class="text-muted-foreground">
              {{ t('privacyPolicy.sections.howWeUseInformation.content') }}
            </p>

            <h2 class="text-xl font-semibold text-foreground">
              {{ t('privacyPolicy.sections.dataSecurity.title') }}
            </h2>
            <p class="text-muted-foreground">
              {{ t('privacyPolicy.sections.dataSecurity.content') }}
            </p>

            <h2 class="text-xl font-semibold text-foreground">
              {{ t('privacyPolicy.sections.yourRights.title') }}
            </h2>
            <p class="text-muted-foreground">
              {{ t('privacyPolicy.sections.yourRights.gdpr.content') }}
            </p>

            <h2 class="text-xl font-semibold text-foreground">
              {{ t('privacyPolicy.sections.contact.title') }}
            </h2>
            <p class="text-muted-foreground">
              {{ t('privacyPolicy.sections.contact.content') }}
            </p>
            <p class="text-muted-foreground">
              Email:
              <a :href="`mailto:${BUSINESS_EMAIL}`" class="text-primary hover:underline">
                {{ BUSINESS_EMAIL }}
              </a>
            </p>
            <p class="text-muted-foreground">
              {{ t('privacyPolicy.sections.contact.website') }}
            </p>
          </section>
        </article>
      </div>
    </main>
  </div>
</template>
