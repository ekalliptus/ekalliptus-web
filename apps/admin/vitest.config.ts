import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

export default defineConfig({
  test: {
    globals: true,
    environment: 'happy-dom',
    include: ['src/__tests__/**/*.test.ts'],
    exclude: ['**/node_modules/**', '.nuxt/**', '.output/**', '.wrangler/**'],
    testTimeout: 10000,
  },
  resolve: {
    alias: {
      '~': resolve(__dirname, 'src'),
      '@': resolve(__dirname, 'src'),
      '#imports': resolve(__dirname, 'src/__mocks__/nuxt-imports.ts'),
    },
  },
})
