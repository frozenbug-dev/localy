# Code Style

## Naming Conventions

File names use `kebab-case` (`use-overlay.tsx`, `create-api-routes.md`). Variables use `camelCase`. Classes (rare, prefer factory functions) use `PascalCase`.

Keys in JSON objects (e.g. API responses) use `snake_case`. Keys in JS/TS objects use `camelCase`:

```ts
// API response — snake_case
const data = await fetch('/api/users').then(r => r.json())
// { user_id: "abc", display_name: "Alice" }

// Internal object — camelCase
const user = {userId: data.user_id, displayName: data.display_name}
```

## Factory Functions Over Classes

Prefer factory functions that return an object with methods and state. They avoid `this` binding issues and keep the API explicit:

```ts
// Prefer this
function createOverlay(Component, options) {
  const items = new Map()
  return {
    open(id, props) { ... },
    close(id) { ... },
    Viewport() { ... },
  }
}

// Instead of this
class Overlay {
  private items: Map<string, ...>
  open(id: string, props: ...) { ... }
}

// Also prefer this
const authMachine = setup({ types: {...}, actors: {...} }).createMachine({...})

// Instead of classes
class AuthMachine extends Machine { ... }
```

## Error Classes

When new error types are needed, extend the `Error` class. Keep them small — add only the distinguishing property:

```ts
export class ZeroError extends Error {
  type: string
  constructor(message: string) {
    super(message)
    this.type = 'ZERO_ERROR'
  }
}

export class ZeroUnauthorized extends ZeroError {
  constructor() {
    super('You need to log in to do this action.')
    this.type = 'UNAUTHORIZED'
  }
}
```

For HTTP API errors, use `defineErrorCatalog` from `evlog` (see [Creating API Routes](./creating-api-routes.md)).

## Comments

Comments should be reserved for explaining **why** something is done the way it's done, specifically when the logic is based on external information not present in the codebase (e.g. business requirements). The code should be self-documenting — use clear function names, small functions, and explicit variable names instead of comments.

```ts
// Avoid
// Check if user is admin
if (user.role === 'admin') { ... }

// Prefer — use a named function
function assertIsAdmin(user: AuthContext): asserts user is AdminAuthContext {
  if (user.role !== 'admin') throw new ZeroForbidden()
}
assertIsAdmin(ctx)
```

## File Organization

The "main attraction" in a file goes at the top so the reader immediately sees the entrypoint. Deeper implementation details go progressively lower. The more internal a function is, the lower in the file it should be:

```ts
// file.ts

// 1. Exports (the entrypoint)
export function uploadProfilePicture(userId: string, file: File) { ... }

// 2. Supporting functions
function validateFile(file: File) { ... }

// 3. Internal helpers
function generateFileName(userId: string) { ... }
```
