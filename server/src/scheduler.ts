import {join} from 'node:path'

import type {Cron} from 'croner'

import {loadInitializers} from './lib/glob'
import {log} from './lib/logger'

export async function startScheduler() {
  const jobs = await loadInitializers<Cron>(join(process.cwd(), '**', 'cron', '*.cron.*'))

  log.info('cron', 'ready')

  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))

  async function shutdown(signal: string) {
    log.info('cron', `received ${signal}, shutting down`)

    jobs.forEach(job => job.stop())

    process.exit(0)
  }
}
