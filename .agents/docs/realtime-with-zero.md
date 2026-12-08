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
// server/src/zero/mutators/namespace.mutators.ts (trimmed)
import {defineMutator} from '@rocicorp/zero'
import * as z from 'zod'

import {zql} from '../schema.gen'
import {assertIsUser} from '../util/assertions'
import {assertProjectRole} from '../util/project-access'
import {orNotFound} from '../util/rows'

const NamespaceCreateSchema = z.object({id: z.uuid(), projectId: z.uuid(), name: NamespaceName})

export const namespaces = {
  create: defineMutator(NamespaceCreateSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    await assertProjectRole({tx, ctx, projectId: args.projectId, required: 'maintainer'})
    // The id comes from the caller (see "Generate IDs on the Client" below).
    await tx.mutate.namespace.insert({...args, organizationId: ctx.organization.id})
  }),

  delete: defineMutator(z.object({id: z.uuid()}), async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const namespace = orNotFound(await tx.run(zql.namespace.where('id', args.id).one()), 'Namespace')
    await assertProjectRole({tx, ctx, projectId: namespace.projectId, required: 'maintainer'})
    await tx.mutate.namespace.delete({id: args.id})
  }),
}
```

Register each domain object in `server/src/zero/mutators.ts` with `defineMutators({..., namespaces})`.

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

Server mutators allow overriding client mutators with server-specific logic (e.g. side effects like sending emails, logging, or calling external services). None are overridden yet (`defineMutators(mutators, {})`); this is how one would look:

```ts
// server/src/verticals/zero/server-mutators.ts
import {defineMutators} from '@rocicorp/zero'

import {mutators as clientMutators} from '../../zero/mutators'

export const serverMutators = defineMutators(clientMutators, {
  // Example: notify someone when they're added to a project
  projectMembers: {
    add: defineMutator(MemberAddSchema, async ({ctx, tx, args}) => {
      // Run the shared logic (permission checks + insert) first
      await clientMutators.projectMembers.add.fn({ctx, tx, args})

      // Then the server-only side effect
      await emailSender.send(/* ... */)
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
  await tx.mutate.namespace.insert({...})
}
```

API routes that need Zero's permission helpers or writes can run their own server transaction with `zeroDatabase` from `server/src/verticals/zero/zero-database.ts` (see `server/src/verticals/projects/upload-logo.ts`).

## Server: Queries

Queries handle data reads. They validate their parameters with Zod, check access, and return a ZQL query that Zero keeps in sync:

```ts
// server/src/zero/queries/namespace.queries.ts
import {defineQuery} from '@rocicorp/zero'
import * as z from 'zod'

import {zql} from '../schema.gen'
import {assertIsUser} from '../util/assertions'
import {visibleProjectFilter} from '../util/project-access'

export const namespaceQueries = {
  listNamespaces: defineQuery(z.object({projectId: z.uuid()}), ({args, ctx}) => {
    assertIsUser(ctx)

    // Return the query itself (no `.run()`): Zero syncs it and keeps it live.
    return zql.namespace
      .where('projectId', args.projectId)
      .where('organizationId', ctx.organization.id)
      .whereExists('project', visibleProjectFilter(ctx))
      .orderBy('name', 'asc')
      .related('keys', keys => keys.count())
  }),
}
```

Register query groups in `server/src/zero/queries.ts` with `defineQueries({..., namespaceQueries})`. For paginated lists, see [Infinite Scrolling](./infinite-scrolling.md).

### Aggregates and JSON Filters

When a component only needs a number, sync the number instead of the rows ([ZQL docs](https://zero.rocicorp.dev/docs/zql#aggregates)):

- `count()`, `sum()`, `avg()`, `min()`, `max()` end a query and make it return a single value, e.g. `zql.translationKey.where(...).count()`.
- Inside `related()` they replace the related rows with the value: `.related('keys', keys => keys.count())` gives each namespace `keys: number`.
- `groupBy('column').count()` returns one row per group; `distinct('column')` returns the distinct values. Neither can be combined with `limit()`, `related()` or another aggregate yet.
- `where(({cmp, json}) => cmp(json('config', 'region'), 'eu'))` filters on a value inside a `jsonb` column.

Put the aggregate inside the `defineQuery()` definition; calling `.count()` on the query it returns throws.

## Client: Provider & Hook

On the client, wrap the app with `ZeroProvider` and use the `useZero` hook to interact with Zero:

```tsx
// web/src/lib/zero/provider.tsx wraps the workspace routes in <ZeroProvider>.

// In any component below it (see web/src/components/features/namespaces/namespaces-list.tsx)
import {useQuery} from '@rocicorp/zero/react'
import {queries} from 'server/zero/queries'

import {useZero} from '#/lib/zero/use-zero'

function NamespaceList({projectId}: {projectId: string}) {
  const {mutators, attemptMutation} = useZero()
  const [namespaces, result] = useQuery(queries.namespaceQueries.listNamespaces({projectId}))

  if (namespaces.length === 0 && result.type === 'unknown') return <Spinner />

  return (
    <ul>
      {namespaces.map(namespace => (
        <li key={namespace.id}>
          {namespace.name}
          <Button
            onPress={() => void attemptMutation(mutators.namespaces.delete({id: namespace.id}), async () => undefined)}
          >
            Delete
          </Button>
        </li>
      ))}
    </ul>
  )
}
```

### `attemptMutation` Pattern

Always wrap client-side mutations in `attemptMutation` (`web/src/lib/zero/use-zero.ts`). The change applies optimistically right away; `attemptMutation` waits for the server, shows a toast and returns `undefined` if the server rejects it (validation, authorization), and otherwise returns whatever the callback returns:

```ts
const {mutators, attemptMutation} = useZero()

const saved = await attemptMutation(mutators.namespaces.create({id: uuidv7(), projectId, name}), async () => true)
if (saved) onOpenChange({open: false}) // only close the dialog once the server accepted it

// Fire-and-forget (e.g. inline edits): don't await, the optimistic update is already on screen.
void attemptMutation(mutators.translations.set({id: uuidv7(), keyId, languageId, value}), async () => undefined)
```

## Error Types

Mutators and queries throw the typed errors from `server/src/zero/util/errors.ts` (`ZeroUnauthorized`, `ZeroForbidden`, the generic `ZeroError`) and `ZeroNotFound` from `server/src/zero/util/rows.ts`:

```ts
import {ZeroError} from '../util/errors'
import {orNotFound} from '../util/rows'

const membership = orNotFound(await tx.run(zql.projectMember.where('id', args.id).one()), 'Project member')
if (otherMaintainers.length === 0) throw new ZeroError('A project needs at least one maintainer.')
```

On the client you don't catch them yourself: `attemptMutation` shows the error's message in a toast and returns `undefined`, so write messages that make sense to the user.
