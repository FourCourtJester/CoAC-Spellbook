import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['extract/**/*.test.ts', 'schema/**/*.test.ts'],
  },
})
