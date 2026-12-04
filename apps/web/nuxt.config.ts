import { fileURLToPath } from 'node:url'
import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
  compatibilityDate: '2026-03-12',
  srcDir: 'src/',
  serverDir: 'server/',
  dir: {
    public: fileURLToPath(new URL('./public', import.meta.url)),
  },
  devtools: { enabled: false },
  ssr: true,
  css: ['~/styles/global.css', '~/styles/prose.css'],
  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },
  runtimeConfig: {
    erpApiBaseUrl: process.env.ERP_API_BASE_URL || 'https://erp-api.ekalliptus.com',
    supabaseUrl: process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '',
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '',
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    public: {
      siteUrl: 'https://ekalliptus.com',
      erpApiBaseUrl: process.env.ERP_API_BASE_URL || 'https://erp-api.ekalliptus.com',
      googleSiteVerification: process.env.PUBLIC_GOOGLE_SITE_VERIFICATION || '',
      bingSiteVerification: process.env.PUBLIC_BING_SITE_VERIFICATION || '',
    },
  },
  nitro: {
    preset: 'cloudflare_module',
    cloudflare: {
      deployConfig: true,
      nodeCompat: true,
    },
    compressPublicAssets: true,
  },
  app: {
    head: {
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
    },
  },
  typescript: {
    strict: true,
    typeCheck: false,
  },
})
