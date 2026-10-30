import type {QueryClient} from '@tanstack/react-query'
import type {Actor} from 'xstate'

import type {authMachine} from './auth/machine'

export interface RouterContext {
  auth: Actor<typeof authMachine>
  queryClient: QueryClient
}
