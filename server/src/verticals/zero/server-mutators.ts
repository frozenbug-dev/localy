import {defineMutators} from '@rocicorp/zero'

import {mutators} from '../../zero/mutators'

/**
 * These mutators run on the server and are authoritative.
 *
 * If a mutation fails here, it will also fail in the client.
 *
 * You can override mutators with extra logic that only runs server-side,
 * and this is recommended any time there is logic that must be protected from client exposure.
 */
export const serverMutators = defineMutators(mutators, {})
