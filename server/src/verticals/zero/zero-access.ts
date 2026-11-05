import type {UserAuthContext} from '../../zero/schema'
import {serverMutators} from './server-mutators'
import {zeroDatabase} from './zero-database'

type ServerMutators = typeof serverMutators
type ZeroServerTransaction = Parameters<Parameters<typeof zeroDatabase.transaction>[0]>[0]

interface MutationCall<Args> {
  mutator: (mutators: ServerMutators) => {
    fn: (options: {tx: ZeroServerTransaction; ctx: UserAuthContext; args: Args}) => Promise<unknown>
  }
  args: Args
}

type RunInTransaction = <Args>(call: MutationCall<Args>) => Promise<unknown>

/**
 * Runs a Zero server mutator as the user, so callers outside the Zero client (MCP tools, the Tolgee-compatible API)
 * share the app's permission checks (project roles, translator languages) and side effects (marking projects for
 * publishing).
 */
export async function runMutation<Args>(ctx: UserAuthContext, call: MutationCall<Args>) {
  await runMutations(ctx, run => run(call))
}

/** Like `runMutation`, for several mutators that must succeed or fail together. */
export async function runMutations(ctx: UserAuthContext, mutate: (run: RunInTransaction) => Promise<unknown>) {
  await zeroDatabase.transaction(tx => mutate(({mutator, args}) => mutator(serverMutators).fn({tx, ctx, args})))
}

/** Runs ZQL (e.g. built by the app's Zero query definitions) against the database. */
export async function runQuery<Result>(read: (tx: ZeroServerTransaction) => Promise<Result>) {
  return zeroDatabase.transaction(read)
}
