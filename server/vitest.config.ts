import path from 'node:path'

import {defineConfig} from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/integration/**/*.test.ts'],
    globals: false,
    globalSetup: [path.resolve('test/global-setup.ts')],
    hookTimeout: 30_000,
    testTimeout: 60_000,
  },
})
