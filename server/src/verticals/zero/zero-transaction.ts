import {AsyncLocalStorage} from 'node:async_hooks'

import type {ServerTransaction} from '@rocicorp/zero'
import type {DrizzleTransaction} from '@rocicorp/zero/server/adapters/drizzle'

import type {db} from '../../db/client'
import type {schema} from '../../zero/schema.gen'

type ZeroTx = ServerTransaction<typeof schema, DrizzleTransaction<typeof db>>

interface TransactionContext {
  transaction: ZeroTx
}

const localStorage = new AsyncLocalStorage<TransactionContext>()

export function provideZeroTransaction(transaction: ZeroTx, callback: (...args: unknown[]) => unknown) {
  return localStorage.run({transaction}, callback)
}

/**
 * Used to get the current transaction context of a mutation.
 * Mostly useful to not pass around the transaction in services
 * so it's easy to make DB queries without duplicating code.
 */
export function useZeroTransaction(): ZeroTx {
  const context = localStorage.getStore()
  if (!context) throw new Error('Zero transaction not provided!')

  return context.transaction
}
