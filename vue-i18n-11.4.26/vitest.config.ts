import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // e2e/ は Playwright の担当。Vitest には拾わせない
    include: ['test/**/*.test.ts'],
    environment: 'node',
  },
})
