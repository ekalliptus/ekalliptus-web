import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

export default defineConfig({
  test: {
    globals: true,
    environment: 'happy-dom',
    include: ['**/*.{test,spec}.{js,ts}'],
    exclude: ['**/node_modules/**', '.opencode/**', '.nuxt/**', '.output/**', '.wrangler/**', 'dist/**', '.astro/**'],
    testTimeout: 10000
  },
  resolve: {
    alias: {
      '~': resolve(__dirname, 'src'),
      '@': resolve(__dirname, 'src'),
      '#imports': resolve(__dirname, 'src/__mocks__/nuxt-imports.ts'),
      'cloudflare:workers': resolve(__dirname, 'src/__mocks__/cloudflare-workers.ts')
    }
  }
})
