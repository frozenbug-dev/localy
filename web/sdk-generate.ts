import {execSync} from 'node:child_process'

import {createClient} from '@hey-api/openapi-ts'
import json from 'server/openapi' with {type: 'json'}

await createClient({
  input: json,
  output: {
    path: 'src/lib/api-sdk',
  },
  logs: {level: 'silent'},
  plugins: ['zod', '@tanstack/react-query', '@hey-api/client-fetch'],
})

execSync('oxfmt')
