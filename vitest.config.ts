import {defineConfig} from 'vitest/config'

export default defineConfig({
  test: {
    projects: ['web/vite.config.ts', 'server/vitest.config.ts', 'server/vitest.unit.config.ts'],
    passWithNoTests: true,
  },
})
