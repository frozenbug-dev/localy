# DB Schema Management

This guide covers how database tables, relations, migrations, and the Zero sync layer fit together in the project.

## Directory Layout

```
server/src/db/
├── drizzle.config.ts       # Drizzle Kit config (dialect, output, schema entry)
├── drizzle-zero.config.ts  # drizzle-zero bridge — which tables/relations Zero exposes
├── client.ts               # Drizzle client + runMigrations()
├── schema.ts               # Barrel re-export from tables/
└── tables/
    ├── auth.ts             # All auth-related tables + relations
    └── util.ts             # uuidv7() and timestamps() helpers

server/src/zero/
├── schema.gen.ts           # AUTO-GENERATED — do not edit
├── schema.ts               # AuthContext types, module augmentation, re-exports
├── mutators.ts             # defineMutators index
├── mutators/               # Per-domain mutators (Zod + defineMutator)
├── queries.ts              # defineQueries index
└── queries/                # Per-domain queries (Zod + ZQL)

server/drizzle/
├── 0000_*.sql              # Migration files (created by db:generate)
└── 0001_*.sql
```

## Creating Tables

Tables are defined with Drizzle ORM using `pgTable` from `drizzle-orm/pg-core`. Keep table definitions in `server/src/db/tables/` — group related tables in a single file (like `auth.ts`), or split into per-domain files re-exported from `schema.ts`.

### Column Utilities

Use the shared helpers from `tables/util.ts` instead of raw column builders. `uuidv7()` gives you time-ordered UUIDs via PostgreSQL's `uuidv7()` function — preferred for primary keys because they index well in B-trees. Create new utilities when it makes sense.

### Table Definition Example

```ts
// server/src/db/tables/project.ts
import {pgTable, text, uuid, index} from 'drizzle-orm/pg-core'
import {timestamps, uuidv7} from './util'

export const project = pgTable(
  'project',
  {
    id: uuidv7('id').primaryKey(),
    name: text('name').notNull(),
    description: text('description'),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organization.id, {onDelete: 'cascade'}),
    ...timestamps(),
  },
  table => [index('project_organizationId_idx').on(table.organizationId)]
)
```

### Casing Convention

- **Code**: `camelCase` column names (`organizationId`, `createdAt`)
- **Database**: `snake_case` via the string argument to column builders (`'organization_id'`, `'created_at'`)
- **Zero client**: `camelCase` again (the `drizzle-zero` config uses `casing: 'camelCase'`)

Columns that need a different name in Zero than the DB name get a `serverName` in the generated schema — handled automatically by `drizzle-zero` when `casing: 'camelCase'` is set.

### Registering New Tables

If you add a new table file, re-export it from `schema.ts` so Drizzle and `drizzle-zero` can see it:

```ts
// server/src/db/schema.ts
export * from './tables/auth'
export * from './tables/project'
```

## Defining Relations

Relations are defined with `drizzle-orm`'s `relations()` function. Each relation is exported as a named constant following the `{tableName}Relations` convention:

```ts
import {relations} from 'drizzle-orm'

export const projectRelations = relations(project, ({one, many}) => ({
  organization: one(organization, {
    fields: [project.organizationId],
    references: [organization.id],
  }),
  tasks: many(task),
}))
```

### Supported Relationships

| Relation    | Drizzle helper | Direction                  |
| ----------- | -------------- | -------------------------- |
| One-to-one  | `one()`        | Child → Parent             |
| One-to-many | `many()`       | Parent → Children          |
| Many-to-one | `one()` on FK  | FK side → referenced table |

### Foreign Keys

Always declare foreign keys with `.references()` on the column and `onDelete: 'cascade'`:

```ts
organizationId: uuid('organization_id')
  .notNull()
  .references(() => organization.id, {onDelete: 'cascade'}),
```

The cascade ensures that deleting a parent row automatically removes its children — both in Drizzle and in Zero's mutation engine. There might be cases where another `onDelete` is suitable, ask the user for clarifications.

## Migrations

Migrations are managed by Drizzle Kit. The workflow:

```bash
# 1. Generate migration SQL from your schema changes
pnpm db:generate

# 2. Review the generated SQL in server/drizzle/
# 3. Apply the migration
pnpm db:migrate
```

Migrations run automatically on server startup via `runMigrations()` from `server/src/db/client.ts`.

### Zero Schema Regeneration

After adding a new table, you must regenerate the Zero schema:

```bash
pnpm zero:generate
```

This runs `drizzle-zero generate` which reads the Drizzle schema, reads `drizzle-zero.config.ts`, and produces `server/src/zero/schema.gen.ts`. That file is **fully generated** — never edit it by hand.

## Connecting to Zero (drizzle-zero)

### The Config File

`server/src/db/drizzle-zero.config.ts` is the bridge between Drizzle and Zero:

```ts
import {drizzleZeroConfig} from 'drizzle-zero'
import * as drizzleSchema from './schema'

export default drizzleZeroConfig(drizzleSchema, {
  casing: 'camelCase',

  tables: {
    user: true,
    session: true,
    organization: true,
    member: true,
    team: true,
    teamMember: true,
  },

  manyToMany: {},
  suppressDefaultsWarning: true,
})
```

### Key Config Options

- **`tables`** — Only tables listed here with `true` appear in the Zero schema. Tables set to `false` or omitted stay on the server only (for backend logic, background jobs, etc.). This supports Zero's expand/migrate/contract pattern — start with a small set of tables and expand over time.

- **`casing`** — `'camelCase'` means the generated Zero schema uses camelCase field names. This matches the convention in the codebase where JS/TS objects use camelCase.

- **`manyToMany`** — Define synthetic many-to-many relations here when you want to traverse junction tables directly in Zero queries. The key is the name of the relation (must not conflict with existing Drizzle relations), and the value specifies the source table, junction table fields, and target table.

  ```ts
  manyToMany: {
    userOrgs: {
      source: 'user',
      through: ['organizationId'],
      target: 'organization',
      via: 'member',
    },
  },
  ```

  This lets you query `zql.user.related('userOrgs')` without loading the `member` junction table explicitly.

### What `zero:generate` Produces

Running `pnpm zero:generate` creates `server/src/zero/schema.gen.ts` containing:

- A `schema` object with `tables` and `relationships` — the Zero representation of your database.
- A `Schema` type used for module augmentation (`DefaultTypes`).
- Row types like `User`, `Project`, etc.
- A `zql` query builder for server-side Zero queries.

### Wrap with Auth Context

`server/src/zero/schema.ts` wraps the generated schema and augments Zero's `DefaultTypes` with `AuthContext`:

```ts
declare module '@rocicorp/zero' {
  interface DefaultTypes {
    context: AuthContext
  }
}

export interface UserAuthContext {
  role: 'user'
  user: {id: string; email: string; name: string; username: string}
  organization: {id: string; slug: string; role: 'owner' | 'admin' | 'member'}
}

export interface AdminAuthContext {
  role: 'admin'
  user: {id: string; email: string}
}

export type AuthContext = UserAuthContext | AdminAuthContext

export {builder, schema, zql} from './schema.gen'
```

This makes auth context type-safe in all mutators and queries — `ctx` is typed as the discriminated union and you narrow it with assertion utilities.

## Mutators & Relations

### Inserting with Relations

When inserting rows that reference other tables, include the foreign key value:

```ts
export const assets = {
  create: defineMutator(AssetCreateSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const assetId = crypto.randomUUID()

    await tx.mutate.asset.insert({
      id: assetId,
      name: args.name,
      organizationId: ctx.organization.id,
      createdBy: ctx.user.id,
    })

    // Insert junction rows for many-to-many relations
    if (args.tagIds.length) {
      for (const tagId of args.tagIds) {
        await tx.mutate.assetTag.insert({
          id: crypto.randomUUID(),
          assetId,
          tagId,
          organizationId: ctx.organization.id,
        })
      }
    }
  }),
}
```

### Cascading Deletes

When a foreign key has `onDelete: 'cascade'`, deleting the parent row removes children automatically. For a **hard** delete (permanently removing rows):

```ts
// Deleting a team removes all team members through cascade
await tx.mutate.team.delete({id: teamId})
```

For a **soft** delete, add a `deletedAt` column and filter it out in queries instead.

## Querying Relations in Zero

On the client, use Zero's `related()` method to traverse relations in a single query:

```tsx
function ProjectList() {
  const {z} = useZero()
  const projects = z.query.project
    .where('organizationId', orgId)
    .related('tasks', q => q.orderBy('createdAt', 'desc'))
    .related('organization') // pulls in the parent org
    .run()

  return (
    <ul>
      {projects.map(p => (
        <li key={p.id}>
          {p.name} ({p.organization.name}) — {p.tasks.length} tasks
        </li>
      ))}
    </ul>
  )
}
```

- `related()` works with `one` and `many` relations defined in Drizzle.
- For `many` relations, you can chain `.where()`, `.orderBy()`, `.limit()` on the sub-query.
- All relations from the Drizzle schema are available via the generated Zero schema — no extra config needed for simple relations.

### On the Server (Queries)

Server-side Zero queries use the `zql` builder:

```ts
const results = zql.project
  .where('organizationId', ctx.organization.id)
  .related('tasks', q => q.where('status', 'open'))
  .orderBy('createdAt', 'desc')
  .limit(50)
  .run()
```

## Complete Workflow: Adding a Table with Relations

Here's the end-to-end checklist for adding a new `tag` table linked to `asset` through a junction table:

### 1. Define tables and relations

```ts
// server/src/db/tables/tag.ts
export const tag = pgTable(
  'tag',
  {
    id: uuidv7('id').primaryKey(),
    name: text('name').notNull(),
    color: text('color'),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organization.id, {onDelete: 'cascade'}),
    ...timestamps(),
  },
  table => [index('tag_organizationId_idx').on(table.organizationId)]
)

export const assetTag = pgTable(
  'asset_tag',
  {
    id: uuidv7('id').primaryKey(),
    assetId: uuid('asset_id')
      .notNull()
      .references(() => asset.id, {onDelete: 'cascade'}),
    tagId: uuid('tag_id')
      .notNull()
      .references(() => tag.id, {onDelete: 'cascade'}),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organization.id, {onDelete: 'cascade'}),
    ...timestamps(),
  },
  table => [
    index('assetTag_assetId_idx').on(table.assetId),
    index('assetTag_tagId_idx').on(table.tagId),
    uniqueIndex('assetTag_assetId_tagId_idx').on(table.assetId, table.tagId),
  ]
)

// Relations (in the same file)
export const tagRelations = relations(tag, ({one, many}) => ({
  organization: one(organization, {
    fields: [tag.organizationId],
    references: [organization.id],
  }),
  assetTags: many(assetTag),
}))

export const assetTagRelations = relations(assetTag, ({one}) => ({
  asset: one(asset, {
    fields: [assetTag.assetId],
    references: [asset.id],
  }),
  tag: one(tag, {
    fields: [assetTag.tagId],
    references: [tag.id],
  }),
}))
```

### 2. Re-export from `schema.ts`

```ts
// server/src/db/schema.ts
export * from './tables/auth'
export * from './tables/tag'
```

### 3. Generate and apply the migration

```bash
pnpm db:generate
# Review the SQL in server/drizzle/
pnpm db:migrate
```

### 4. Expose to Zero

```ts
// server/src/db/drizzle-zero.config.ts
tables: {
  // ... existing tables
  tag: true,
  assetTag: true,
},
manyToMany: {
  // Traverse tags directly from asset without touching the junction table
  assetTags: {
    source: 'asset',
    through: ['tagId'],
    target: 'tag',
    via: 'assetTag',
  },
  tagAssets: {
    source: 'tag',
    through: ['assetId'],
    target: 'asset',
    via: 'assetTag',
  },
},
```

### 5. Regenerate Zero schema

```bash
pnpm zero:generate
```

### 6. Add mutators

```ts
// server/src/zero/mutators/tag.mutators.ts
const TagCreateSchema = z.object({
  name: z.string().min(1),
  color: z.string().optional(),
})

export const tags = {
  create: defineMutator(TagCreateSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    await tx.mutate.tag.insert({
      id: crypto.randomUUID(),
      name: args.name,
      color: args.color ?? null,
      organizationId: ctx.organization.id,
    })
  }),
}
```

### 7. Register mutators

```ts
// server/src/zero/mutators.ts
export const mutators = defineMutators({assets, tags})
```

### 8. Query on the client

```tsx
const {z} = useZero()
const assets = z.query.asset
  .where('organizationId', orgId)
  .related('assetTags', q => q.related('tag'))
  .run()
```

## Best Practices

- **Re-export everything from `schema.ts`** — Drizzle, `drizzle-zero`, and `db` client all import from this single file. New table files must be added here.

- **Use `uuidv7()` for all primary keys** — they are time-ordered, B-tree friendly, and the default across all tables. Don't use auto-increment integers.

- **Every table gets `...timestamps()`** — the `createdAt`/`updatedAt` columns are a universal convention in this project.

- **Use `onDelete: 'cascade'`** for all foreign keys unless you have an explicit reason not to. It keeps data consistent when rows are deleted through Zero mutators.

- **Only expose tables to Zero that the client needs** — tables used for server-only logic (rate limiting, device codes, verification tokens) should be `false` or omitted from `drizzle-zero.config.ts`. This limits sync payload and keeps the Zero schema focused.

- **Prefer Zero queries over raw Drizzle** on the client side. Raw Drizzle queries in API routes are for server-only operations (background jobs, webhooks, cron). All UI data should come through Zero for realtime sync.

- **Name relations `{tableName}Relations`** — the generated Zero schema uses these names. If you change the relation name, re-run `zero:generate`.

- **Mutators always start with an authorization check** — call `assertIsUser(ctx)`, `assertIsAdmin(ctx)`, or `assertIsOrganizationAdmin(ctx)` before any DB writes.

- **Don't edit `schema.gen.ts`** — it is fully generated by `drizzle-zero`. Any manual changes will be lost on the next `zero:generate`.
