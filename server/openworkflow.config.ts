import {defineConfig} from '@openworkflow/cli'
import {BackendPostgres} from 'openworkflow/postgres'

import {ENV} from './src/env'

export default defineConfig({
  backend: await BackendPostgres.connect(ENV.DATABASE.URL!),
  dirs: ['./src/jobs'],
  ignorePatterns: ['**/*.test.*'],
})
