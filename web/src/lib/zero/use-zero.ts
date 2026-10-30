import type {MutateRequest} from '@rocicorp/zero'
import {useZero as useZ} from '@rocicorp/zero/react'
import {mutators} from 'server/zero/mutators'
import {queries} from 'server/zero/queries'
import {toast} from 'sonner'

export function useZero() {
  const z = useZ()

  async function attemptMutation<T>(
    request: MutateRequest<any>,
    cb: (result: ReturnType<typeof z.mutate>) => Promise<T>
  ) {
    try {
      const clientMutation = z.mutate(request)
      const serverResult = await clientMutation.server

      if (serverResult.type === 'error') throw serverResult.error

      return cb(clientMutation)
    } catch (error) {
      console.error(error)

      if (error && typeof error === 'object') {
        if ('details' in error && typeof error.details === 'string') {
          toast.error(error.details)
          return
        }

        if ('message' in error && typeof error.message === 'string') {
          toast.error(error.message)
          return
        }
      }

      if (error instanceof Error) {
        toast.error(error.message)
      }
    }
  }

  return {z, mutators, queries, attemptMutation}
}
