/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import {devtools} from '@tanstack/devtools-vite'
import {tanstackRouter} from '@tanstack/router-plugin/vite'
import viteReact from '@vitejs/plugin-react'
import {playwright} from '@vitest/browser-playwright'
import {defineConfig} from 'vite'

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    dedupe: ['@rocicorp/zero'],
  },
  plugins: [
    devtools(),
    tailwindcss(),
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
    }),
    viteReact(),
  ],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      // OAuth discovery for MCP clients is served by better-auth on the API server.
      '/.well-known': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      // Uploaded images (profile pictures, project logos) are served by the API server.
      '/user-media': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
      '/zero': {
        target: 'http://localhost:4848',
        changeOrigin: true,
        ws: true,
      },
    },
  },
  test: {
    name: 'web-browser',
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{browser: 'chromium'}],
    },
    include: ['**/*.test.{ts,tsx}'],
    css: true,
  },
})
