import {setTimeout} from 'node:timers/promises'

import {serve} from '@hono/node-server'
import type {Client, Pool} from 'pg'

import {app} from './app'
import {db} from './db/client'
import {ENV} from './env'
import {log} from './lib/logger'

const server = serve(
  {
    fetch: app.fetch,
    port: ENV.PORT,
    hostname: ENV.HOST,
  },
  ({address, port}) => {
    log.info({event: 'server_started', address, port})
  }
)

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

async function shutdown(signal: string) {
  log.info({event: 'shutdown', signal})

  server.close(async error => {
    if (error) {
      log.error({message: error.message, stack: error.stack})
      process.exit(1)
    }

    await (db.$client as Client | Pool).end()

    process.exit(0)
  })

  await setTimeout(10_000)
  process.exit(1)
}
