import {join} from 'node:path'

import {drizzle} from 'drizzle-orm/node-postgres'
import {migrate} from 'drizzle-orm/node-postgres/migrator'

import {ENV} from '../env'
import {log} from '../lib/logger'
import * as schema from './schema'

export const db = drizzle({
  connection: {
    connectionString: ENV.DATABASE.URL,
  },
  schema,
})

export async function runMigrations() {
  await migrate(db, {
    migrationsFolder: join(process.cwd(), 'drizzle'),
  })

  log.info({event: 'migrations_complete'})
}
