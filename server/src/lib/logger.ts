import {AsyncLocalStorage} from 'node:async_hooks'

import {createLogger, log, initLogger, type AuditableLogger} from 'evlog'
import type {EvlogVariables} from 'evlog/hono'
import {tryGetContext} from 'hono/context-storage'

initLogger({
  env: {service: 'skeleton'},
})

const logStorage = new AsyncLocalStorage<AuditableLogger>()

/** Use to wrap functions running outside a Hono request lifecycle. */
export function withWideLog<T extends (...args: any[]) => Promise<any>>(
  name: string,
  fn: T
): (...args: Parameters<T>) => ReturnType<T> {
  const logger = createLogger({job: name})

  return (...args: Parameters<T>) =>
    logStorage.run(logger, async () => {
      const result = await fn(...args)

      logger.emit()

      return result
    }) as ReturnType<T>
}

function useWideLog(): AuditableLogger {
  const c = tryGetContext<EvlogVariables>()

  if (c) return c.get('log')
  else if (logStorage.getStore()) return logStorage.getStore()!

  return createLogger()
}

export {log, useWideLog, initLogger}
