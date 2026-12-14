<script setup lang="ts">
import { computed } from 'vue'
import { useHead } from '#imports'
import { useSiteLocale } from '../composables/useSiteLocale'
import { serializeJsonLd } from '../lib/article-html'

interface FaqItem {
  question: string
  answer: string
}

const props = withDefaults(
  defineProps<{
    faqItems?: FaqItem[]
  }>(),
  {
    faqItems: () => [],
  },
)

const { locale } = useSiteLocale()
const siteUrl = 'https://ekalliptus.com'
const organizationId = `${siteUrl}#organization`

const organization = {
  '@context': 'https://schema.org',
  '@type': ['Organization', 'ProfessionalService'],
  '@id': organizationId,
  name: 'Ekalliptus Digital',
  url: siteUrl,
  logo: `${siteUrl}/ekalliptus_rounded.webp`,
  image: `${siteUrl}/og-image.webp`,
  description:
    'Digital agency Indonesia untuk pengembangan website, aplikasi mobile, UI/UX design, serta maintenance server dan web.',
  email: 'alul@ekalliptus.com',
  telephone: '+6281999900306',
  foundingDate: '2023',
  priceRange: 'IDR 1000000 - 50000000',
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'ID',
  },
  areaServed: { '@type': 'Country', name: 'Indonesia' },
  knowsAbout: [
    'Web Development',
    'Mobile App Development',
    'UI/UX Design',
    'Progressive Web Apps (PWA)',
    'Website Maintenance',
    'WordPress Optimization',
    'Search Engine Optimization (SEO)',
    'Generative Engine Optimization (GEO)',
  ],
  sameAs: [
    'https://www.linkedin.com/company/ekalliptus',
    'https://github.com/ekalliptus',
    'https://www.instagram.com/ekalliptus',
  ],
}

const schemas = computed(() => {
  // Google shows the domain as the site name when it is unsure of `name`; `alternateName` is the
  // brand it should fall back to instead. `url` is the home page itself, as Google asks.
  const webSite = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}#website`,
    name: 'Ekalliptus Digital',
    alternateName: 'Ekalliptus',
    url: `${siteUrl}/`,
    inLanguage: locale.value,
    publisher: { '@id': organizationId },
  }

  // Translated pages are noindex, so FAQ schema is emitted only on the canonical Indonesian route.
  const faqSchema =
    locale.value === 'id' && props.faqItems.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: props.faqItems.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: { '@type': 'Answer', text: item.answer },
          })),
        }
      : null

  return [organization, webSite, ...(faqSchema ? [faqSchema] : [])]
})

useHead({
  script: computed(() =>
    schemas.value.map((schema, index) => ({
      key: `jsonld-schema-${index}`,
      type: 'application/ld+json',
      innerHTML: serializeJsonLd(schema),
    })),
  ),
})
</script>

<template><span v-if="false" /></template>
