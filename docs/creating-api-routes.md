# Creating API Routes

## Technology Stack

The backend is built with:

- **[Hono](https://hono.dev/)** — HTTP framework, extended with [`@hono/zod-openapi`](https://github.com/honojs/middleware/tree/main/packages/zod-openapi)
- **[better-auth](https://www.better-auth.com/)** — authentication
- **[Drizzle ORM](https://orm.drizzle.team/)** with PostgreSQL — database
- **[Zod](https://zod.dev/) + [zod-openapi](https://github.com/samchungy/zod-openapi)** — request/response validation and OpenAPI schema generation
- **[Scalar](https://scalar.com/)** — interactive API documentation
- **[Zero](https://zero.rocicorp.dev/)** — sync engine for most CRUD operations

Most data operations go through Zero (see [Realtime Support with Zero](./realtime-with-zero.md)). Endpoints are built for actions Zero does not support: file uploads, aggregations, webhooks, etc.

## Defining Endpoints

Always create Hono instances via the `createHono()` factory in `server/src/lib/util/hono.ts` — it wraps `OpenAPIHono` with a Zod validation hook that auto-returns structured error responses on validation failures.

Define the endpoint schema with `createRoute()` from `@hono/zod-openapi`, then mount it with `.openapi()`. Auth context is available via `c.var` (set by the middleware in `server/src/lib/middlewares/auth.middleware.ts`):

```ts
// server/src/routes/users/upload-profile-picture.route.ts
import {createRoute, z} from '@hono/zod-openapi'
import {createHono} from '../../lib/util/hono'
import {Users} from '../../verticals/users'

export const uploadProfilePicture = createRoute({
  method: 'post',
  path: '/api/users/profile-picture',
  security: [{session: []}],
  request: {
    body: {
      content: {'multipart/form-data': {schema: z.object({image: z.instanceof(File)})}},
    },
  },
  responses: {
    200: {
      content: {'application/json': {schema: z.object({url: z.string()})}},
      description: 'Profile picture uploaded',
    },
  },
})

export const uploadProfilePictureRoute = createHono().openapi(uploadProfilePicture, async c => {
  const auth = c.var.auth
  const {image} = c.req.valid('form')
  const url = await Users.uploadProfilePicture(auth.user.id, image)
  return c.json({url}, 200)
})
```

A GET endpoint with query params follows the same pattern:

```ts
import {createRoute, z} from '@hono/zod-openapi'

export const searchUsers = createRoute({
  method: 'get',
  path: '/api/users/search',
  security: [{session: []}],
  request: {
    query: z.object({q: z.string().min(1)}),
  },
  responses: {
    200: {
      content: {'application/json': {schema: z.object({users: z.array(z.object({id: z.string(), name: z.string()}))})}},
      description: 'Search results',
    },
  },
})

export const searchUsersRoute = createHono().openapi(searchUsers, async c => {
  const auth = c.var.auth
  const {q} = c.req.valid('query')
  const users = await Users.search(auth.organization.id, q)
  return c.json({users}, 200)
})
```

## Domain-Driven Structure

Business logic lives in `server/src/verticals/`, organized by domain. Each domain folder contains services, utilities, and any domain-specific logic:

```
server/src/verticals/
├── users/
│   ├── index.ts                  # Public API + re-export
│   └── upload-profile-picture.ts # Implementation
├── user-media/
│   ├── index.ts
│   └── serve-file.ts
└── zero/
    ├── index.ts
    ├── server-mutators.ts
    └── zero-transaction.ts
```

### Namespace Export Pattern

Each domain's `index.ts` exports functions directly and also re-exports everything as a namespace:

```ts
// server/src/verticals/users/index.ts
export {uploadProfilePicture, MAX_FILE_SIZE} from './upload-profile-picture'
export * as Users from '.'
```

Route files then import the namespace for clear provenance:

```ts
// In a route file
import {Users} from '../../verticals/users'

const url = await Users.uploadProfilePicture(userId, file)
```

This keeps route files thin — they handle HTTP concerns only. Business logic stays in the vertical.

## Errors

Use `defineErrorCatalog` from `evlog` to declare structured error responses:

```ts
// server/src/lib/errors/catalog.ts
import {defineErrorCatalog} from 'evlog'

export const errors = defineErrorCatalog('skeleton', {
  INTERNAL_ERROR: {status: 500, message: 'An unexpected error occurred.'},
  FORBIDDEN: {status: 403, message: 'You do not have permission.'},
  UNAUTHORIZED: {status: 401, message: 'You need to log in.'},
  VALIDATION_ERROR: {status: 422, message: 'The request data is invalid.'},
  NOT_FOUND: {status: 404, message: ({resource}) => `The ${resource} was not found.`},
  UPLOAD_ERROR: {status: 400, message: 'Could not upload the file.'},
  UNIQUE_VIOLATION: {status: 409, message: ({resource}) => `A ${resource} with that name already exists.`},
})
```

Throw catalog errors in domain logic:

```ts
// In a service
if (!file) throw errors.UPLOAD_ERROR()
if (!user) throw errors.NOT_FOUND({resource: 'user'})
```

The global error middleware (`server/src/lib/middlewares/error.middleware.ts`) catches these and returns the appropriate JSON response.

## Scalar Docs & SDK Generation

### Register OpenAPI + Scalar

```ts
// server/src/lib/openapi.ts
import {Scalar} from '@scalar/hono-api-reference'

export function registerOpenAPI(app: OpenAPIHono) {
  app.openAPIRegistry.registerComponent('securitySchemes', 'session', {
    type: 'apiKey',
    in: 'cookie',
    name: 'session',
  })
  app.doc31('/api/openapi.json', {info: {title: 'Skeleton API', version: '1.0.0'}})
  app.get('/api/openapi', Scalar({url: '/api/openapi.json'}))
}
```

### Auto-Generate Client SDK

In development, a typed client SDK is generated from the OpenAPI spec. It includes Zod schemas and TanStack Query hooks:

```ts
// server/src/lib/openapi.ts
// The server writes the OpenAPI spec to server/openapi.json in development:
export function registerOpenAPI(app: OpenAPIHono) {
  // ...
  return {
    generateSDK: () => {
      writeFileSync('openapi.json', JSON.stringify(app.getOpenAPI31Document(apiInfo), null, 2))
    },
  }
}

// web/sdk-generate.ts
// Run automatically on dev server start (pnpm --filter web sdk:generate)
import {createClient} from '@hey-api/openapi-ts'
import json from 'server/openapi' with {type: 'json'}

await createClient({
  input: json,
  output: {path: 'src/lib/api-sdk'},
  plugins: ['zod', '@tanstack/react-query', '@hey-api/client-fetch'],
})
```

The generated SDK lives in `web/src/lib/api-sdk`. Configure the HTTP client once in `web/src/main.tsx`:

## Database (Drizzle)

The database client uses Drizzle with PostgreSQL. Migrations are run on server start:

```ts
// server/src/db/client.ts
import {drizzle} from 'drizzle-orm/node-postgres'
import {migrate} from 'drizzle-orm/node-postgres/migrator'

export const db = drizzle({connection: {connectionString: ENV.DATABASE.URL}, schema})

export async function runMigrations() {
  await migrate(db, {migrationsFolder: 'drizzle'})
}
```

Schema files live in `server/drizzle/`. After editing schemas, run `pnpm db:generate` to create migration files.
