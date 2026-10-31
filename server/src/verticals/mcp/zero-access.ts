import type {UserAuthContext} from '../../zero/schema'
import {Zero} from '../zero'

type ServerMutators = typeof Zero.serverMutators
type ZeroServerTransaction = Parameters<Parameters<typeof Zero.zeroDatabase.transaction>[0]>[0]

/**
 * Runs a Zero server mutator as the user, so tools share the app's permission checks (project roles,
 * translator languages) and side effects (marking projects for publishing).
 */
export async function runMutation<Args>(
  ctx: UserAuthContext,
  {
    mutator: pickMutator,
    args,
  }: {
    mutator: (mutators: ServerMutators) => {
      fn: (options: {tx: ZeroServerTransaction; ctx: UserAuthContext; args: Args}) => Promise<unknown>
    }
    args: Args
  }
) {
  const mutator = pickMutator(Zero.serverMutators)
  await Zero.zeroDatabase.transaction(tx => mutator.fn({tx, ctx, args}))
}

/** Runs ZQL (e.g. built by the app's Zero query definitions) against the database. */
export async function runQuery<Result>(read: (tx: ZeroServerTransaction) => Promise<Result>) {
  return Zero.zeroDatabase.transaction(read)
}
