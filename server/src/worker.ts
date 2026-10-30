import {join} from 'node:path'

import {ENV} from './env'
import {loadInitializers} from './lib/glob'
import {log} from './lib/logger'
import {ow} from './lib/openworkflow'

export async function startWorkers() {
  const worker = ow.newWorker({
    concurrency: ENV.WORKERS.CONCURRENCY,
  })

  const handlers = await loadInitializers<() => unknown>(join(process.cwd(), '**', 'workflows', '*.job.*'))
  handlers.forEach(handle => handle())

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
