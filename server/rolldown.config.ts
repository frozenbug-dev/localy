import {globSync} from 'node:fs'

import {defineConfig} from 'rolldown'
import {dts} from 'rolldown-plugin-dts'

export default defineConfig({
  // Jobs are loaded at runtime via glob, so they need to be explicit entries.
  input: ['src/cli.ts', ...globSync('src/jobs/*.job.ts')],
  output: {
    dir: 'dist',
    format: 'es',
    preserveModules: true,
    preserveModulesRoot: 'src',
    cleanDir: true,
  },
  plugins: [dts({entry: ['src/**/*.ts', '!src/**/*.test.ts']})],
  external: /^[^./]/,
  platform: 'node',
  tsconfig: true,
})
