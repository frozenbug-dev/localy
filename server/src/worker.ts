import {join} from 'node:path'

import {ENV} from './env'
import {loadInitializers} from './lib/glob'
import {log} from './lib/logger'
import {ow} from './lib/openworkflow'

export async function startWorkers() {
  // Jobs must be registered before the worker is created, since the worker
  // copies the registered workflows (and their schedules) on construction.
  const handlers = await loadInitializers<() => unknown>(join(import.meta.dirname, 'jobs', '*.job.[jt]s'))
  handlers.forEach(handle => handle())

  const worker = ow.newWorker({
    concurrency: ENV.WORKERS.CONCURRENCY,
  })

  await worker.start()

  log.info('workers', 'workers ready')

  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))

  async function shutdown(signal: string) {
    log.info('workers', `received ${signal}, shutting down`)

    await worker.stop()
    process.exit(0)
  }
}
