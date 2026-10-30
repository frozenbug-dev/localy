import {zeroDrizzle} from '@rocicorp/zero/server/adapters/drizzle'

import {db} from '../../db/client'
import {schema} from '../../zero/schema'

/** Runs Zero server transactions (mutators, or API routes reusing Zero's permission helpers). */
export const zeroDatabase = zeroDrizzle(schema, db)
