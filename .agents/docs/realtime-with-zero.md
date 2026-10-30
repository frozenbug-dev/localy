# Realtime Support with Zero

[Zero](https://zero.rocicorp.dev/) is the primary sync engine for CRUD operations. It provides real-time data synchronization between server and client with optimistic updates, offline persistence, and automatic reconnection.

## Architecture Overview

```
┌─────────────┐    mutations     ┌─────────┐     SQL     ┌────────────┐
│   Client    │ ←──────────────→ │ Server  │ ←─────────→ │ PostgreSQL │
│  (useZero)  │     queries      │ (Zero)  │             │ (Drizzle)  │
└─────────────┘                  └─────────┘             └────────────┘
```

The client sends **mutations** (writes) and **queries** (reads) to the server. Mutations are optimistically applied on the client, validated by the server, and confirmed. Queries are _live_: they push updates whenever the underlying data changes.

## Schema Definition

The Zero schema is generated from Drizzle's table definitions. A `schema.gen.ts` file is produced by the Zero codegen and re-exported alongside custom types:

```ts
// server/src/zero/schema.ts
export interface AdminAuthContext {
  role: 'admin'
  user: {id: string; email: string}
}

export interface UserAuthContext {
  role: 'user'
  user: {id: string; email: string; name: string}
  organization: {id: string; slug: string; role: string}
}

export type AuthContext = AdminAuthContext | UserAuthContext

export {builder, schema, zql} from './schema.gen'
```

## Server: Mutators

Mutators handle data writes. Each mutator validates its input with Zod and performs authorization checks before touching the database.

### Defining Individual Mutators

```ts
// server/src/zero/mutators/asset.mutators.ts
import {defineMutator} from '@rocicorp/zero'
import {assertIsUser} from '../util/assertions'

const AssetCreateSchema = z.object({
  name: z.string().min(1).max(255),
  type: z.enum(['image', 'document', 'video']),
})

export const assets = {
  create: defineMutator(AssetCreateSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const id = crypto.randomUUID()
    await tx.mutate.asset.insert({
      id,
      name: args.name,
      type: args.type,
      organizationId: ctx.organization.id,
      createdAt: Date.now(),
    })
  }),

  delete: defineMutator(z.object({id: z.string()}), async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    await tx.mutate.asset.delete({id: args.id})
  }),
}
```

### Generate IDs on the Client

Mutators run twice: optimistically on the client, then authoritatively on the server. IDs generated inside the mutator (`crypto.randomUUID()`) would differ between the two runs, so the optimistic row would be replaced by a different one. Generate IDs where the mutation is called (`uuidv7()` from `uuidv7`) and pass them as arguments:

```ts
await attemptMutation(mutators.namespaces.create({id: uuidv7(), projectId, name}), async () => true)
```

### Authorization Assertions

Use the assertion utilities to guard mutators. They throw typed `ZeroError` instances that the framework handles:

```ts
// server/src/zero/util/assertions.ts
export function assertIsUser(ctx: AuthContext): asserts ctx is UserAuthContext {
  if (ctx.role !== 'user') throw new ZeroUnauthorized()
}

export function assertIsAdmin(ctx: AuthContext): asserts ctx is AdminAuthContext {
  if (ctx.role !== 'admin') throw new ZeroForbidden()
}

export function assertIsOrganizationAdmin(ctx: AuthContext): asserts ctx is UserAuthContext {
  assertIsUser(ctx)
  if (ctx.organization.role !== 'admin') throw new ZeroForbidden()
}
```

### Server Mutators (Override Layer)

Server mutators allow overriding client mutators with server-specific logic (e.g. side effects like sending emails, logging, or calling external services):

```ts
// server/src/verticals/zero/server-mutators.ts
import {defineMutators} from '@rocicorp/zero'
import {mutators as clientMutators} from '../../zero/mutators'

export const serverMutators = defineMutators(clientMutators, {
  // Override asset.create with server-only logic
  assets: {
    create: defineMutator(AssetCreateSchema, async ({ctx, tx, args}) => {
      assertIsUser(ctx)

      // Call the original client mutator logic
      await clientMutators.assets.create({ctx, tx, args})

      // Then run server-specific logic to send notification
      await emailSender.send(ctx.user.email, 'Asset created', `Created: ${args.name}`)
    }),
  },
})
```

### Transaction Context

Use `provideZeroTransaction` / `useZeroTransaction` (based on Node's `AsyncLocalStorage`) to make the Zero transaction available throughout the call stack without passing it explicitly:

```ts
// server/src/verticals/zero/zero-transaction.ts
import {provideZeroTransaction, useZeroTransaction} from './zero-transaction'

// In a mutator or server handler:
await provideZeroTransaction(tx, async () => {
  // Any function called here can access the tx
  await someService.doWork()
})

// In someService:
function doWork() {
  const tx = useZeroTransaction() // Gets the tx from AsyncLocalStorage
  await tx.mutate.asset.insert({...})
}
```

## Server: Queries

Queries handle data reads. They use Zod for parameter validation and a cursor-based pagination pattern:

```ts
// server/src/zero/queries/asset.queries.ts
import {z} from 'zod'
import {zql} from '../schema'

const ListAssetsParams = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
})

export const assetQueries = {
  list: defineQuery(ListAssetsParams, async ({args: {cursor, limit}, ctx}) => {
    assertIsUser(ctx)
    let query = zql.asset.where('organizationId', ctx.organization.id).orderBy('createdAt', 'desc').limit(limit)

    if (cursor) query = zql.asset.where('createdAt', '<', cursor).orderBy('createdAt', 'desc').limit(limit)

    return query.run()
  }),
}
```

## Client: Provider & Hook

On the client, wrap the app with `ZeroProvider` and use the `useZero` hook to interact with Zero:

```tsx
// App root
;<ZeroProvider>
  <App />
</ZeroProvider>

// In any component
function AssetList() {
  const {z, attemptMutation} = useZero()
  const assets = z.query.asset.where('organizationId', orgId).run()

  const handleDelete = async (id: string) => {
    await attemptMutation(z.mutate.asset.delete({id}), m => m.commit())
  }

  return (
    <ul>
      {assets.map(asset => (
        <li key={asset.id}>
          {asset.name} <Button onClick={() => handleDelete(asset.id)}>Delete</Button>
        </li>
      ))}
    </ul>
  )
}
```

### `attemptMutation` Pattern

Always wrap client-side mutations in `attemptMutation`. It catches server-side errors (validation, authorization) and surfaces them to the caller while still allowing the client to access the optimistic result if successful:

```ts
const {attemptMutation} = useZero()

// Optimistic insert
const result = await attemptMutation(z.mutate.asset.create({name: 'logo.png', type: 'image'}), async clientMutation => {
  // Optimistic result is immediately available on clientMutation
  const {optimistic} = clientMutation
  // Commit waits for server confirmation
  await clientMutation.commit()
  return optimistic
})
```

## Error Types

Zero errors are typed — catch them to provide specific user feedback:

```ts
import {ZeroUnauthorized, ZeroForbidden, ZeroError} from '@/lib/zero/errors'

try {
  await attemptMutation(...)
} catch (err) {
  if (err instanceof ZeroUnauthorized) {
    // Redirect to login
  } else if (err instanceof ZeroForbidden) {
    // Show permission denied message
  } else if (err instanceof ZeroError) {
    // Generic Zero error
  }
}
```
