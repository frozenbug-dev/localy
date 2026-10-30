import {PostgreSqlContainer} from '@testcontainers/postgresql'

export default async function setup() {
  const container = await new PostgreSqlContainer('postgres:18-alpine')
    .withDatabase('skeleton')
    .withUsername('skeleton')
    .withPassword('skeleton')
    .start()

  const url = `postgresql://${container.getUsername()}:${container.getPassword()}@${container.getHost()}:${container.getPort()}/${container.getDatabase()}`

  process.env.DATABASE_URL = url

  const {runMigrations} = await import('../src/db/client')
  await runMigrations()

  globalThis.__testcontainer__ = container
}

export async function teardown() {
  await globalThis.__testcontainer__?.stop()
}

declare global {
  var __testcontainer__: Awaited<ReturnType<PostgreSqlContainer['start']>> | undefined
}
