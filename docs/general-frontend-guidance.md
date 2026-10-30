# General Frontend Guidance

## Data Fetching with TanStack Query

All HTTP API calls go through [`@tanstack/react-query`](https://tanstack.com/query/latest). Most CRUD operations go through Zero instead (see [Realtime Support with Zero](./realtime-with-zero.md)), so TanStack Query is used for endpoints that Zero doesn't cover: SSO configuration, workspace listing, email verification, etc.

All TanStack Query hooks live under `web/src/lib/api/` (e.g. `api/sso.ts`, `api/workspaces.ts`). Query keys are managed centrally via [`@lukemorales/query-key-factory`](https://github.com/lukemorales/query-key-factory) in `web/src/lib/api/keys.ts`:

```ts
import {createQueryKeyStore} from '@lukemorales/query-key-factory'

export const queries = createQueryKeyStore({
  sso: {
    provider: (providerId: string) => [providerId],
  },
  workspaces: {
    all: null,
  },
})
```

Use the factory keys when defining queries and invalidating caches:

```ts
// In useQuery — spread the key object
useQuery({...queries.workspaces.all, queryFn: fetchWorkspaces})

// In mutations — access .queryKey for exact invalidation
queryClient.invalidateQueries({queryKey: queries.sso.provider(id).queryKey})
```

Mutation hooks export both a callback-based `mutate` and a promise-based `*Async` variant:

```ts
// For fire-and-forget with callbacks (e.g. button onClick):
deleteProvider(id, {onSuccess: () => toast.success('Removed')})

// For forms that need await / try-catch:
await registerProviderAsync(args)
```

### `useQuery` Pattern

For GET requests with a parameter that may be empty (e.g. an ID that may not exist), use `skipToken`:

```ts
import {useQuery, skipToken} from '@tanstack/react-query'

export function useSsoProvider(providerId: string | undefined) {
  const {data: provider, ...query} = useQuery({
    queryKey: ['sso-provider', providerId],
    queryFn: providerId
      ? async () => {
          const res = await fetch(`/api/sso/${providerId}`)
          if (!res.ok) throw new Error('Failed to fetch provider')
          return res.json()
        }
      : skipToken,
    retry: false,
  })

  return {provider, ...query}
}
```

### `useMutation` Pattern

Mutations should invalidate the relevant queries on success:

```ts
import {useMutation, useQueryClient} from '@tanstack/react-query'

export function useRegisterSsoProvider() {
  const queryClient = useQueryClient()

  const {mutateAsync: registerProvider, ...mutation} = useMutation({
    async mutationFn(args: {providerId: string; metadata: Record<string, string>}) {
      const res = await fetch('/api/sso/register', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(args),
      })
      if (!res.ok) throw new Error('Failed to register provider')
      return res.json()
    },
    onSuccess: (_data, args) => {
      queryClient.invalidateQueries({queryKey: ['sso-provider', args.providerId]})
    },
    retry: false,
  })

  return {registerProvider, ...mutation}
}
```

## Query Params: Validate with Zod

All query parameters must be validated through [Zod](https://zod.dev/). Never access search params directly — parse them first:

```ts
import {z} from 'zod'

const searchSchema = z.object({
  tab: z.enum(['general', 'billing', 'members']).default('general'),
  page: z.coerce.number().int().positive().default(1),
})

function useSearchParams() {
  const search = useRouterState({select: s => s.location.search})
  return searchSchema.parse(Object.fromEntries(new URLSearchParams(search)))
}
```

## Zero Client Setup

Zero is the primary data layer for CRUD operations. The client setup involves two pieces:

### Provider

```tsx
// web/src/lib/zero/provider.tsx
import {Zero as ZProvider} from '@rocicorp/zero/react'

export function ZeroProvider({children}: PropsWithChildren) {
  const {session} = useRouteContext({from: '/$workspace'})

  const props = useMemo(
    () =>
      ({
        storageKey: 'skeleton',
        cacheURL: new URL('/zero', location.origin).toString(),
        userID: session.user.id,
        schema,
        mutators,
        context: session,
      }) as const,
    [session]
  )

  return <ZProvider {...props}>{children}</ZProvider>
}
```

### `useZero` Hook

```ts
// web/src/lib/zero/use-zero.ts
export function useZero() {
  const z = useZ()

  async function attemptMutation<T>(
    request: ReturnType<typeof z.mutate>,
    cb: (m: ReturnType<typeof z.mutate>) => Promise<T>
  ) {
    const clientMutation = z.mutate(request)
    const serverResult = await clientMutation.server
    if (serverResult.type === 'error') throw serverResult.error
    return cb(clientMutation)
  }

  return {z, mutators, queries, attemptMutation}
}
```

Wrap mutations in `attemptMutation` to handle server-side errors and access both the optimistic result and the confirmed server result.

## Overlays: Dialogs, Modals, Drawers

Use the `createOverlay` utility (`web/src/hooks/use-overlay.tsx`) for any floating panel: dialogs, modals, sheets, drawers. It handles open/close state, exit animations, and return values.

### Creating an Overlay

```ts
import {createOverlay} from '@/hooks/use-overlay'
import type {CreateOverlayProps} from '@/hooks/use-overlay'

// 1. Define the dialog component — accept CreateOverlayProps
function ConfirmDialog({open, onOpenChange, setReturnValue, setExitComplete, message}: CreateOverlayProps & {message: string}) {
  return (
    <Dialog open={open} onOpenChange={(e) => onOpenChange?.(e)}>
      <Dialog.Content>
        <p>{message}</p>
        <Button onClick={() => { setReturnValue?.(true); onOpenChange?.({open: false}) }}>Confirm</Button>
        <Button onClick={() => { setReturnValue?.(false); onOpenChange?.({open: false}) }}>Cancel</Button>
      </Dialog.Content>
    </Dialog>
  )
}

// 2. Create the overlay
export const confirmOverlay = createOverlay(ConfirmDialog)
```

### Using an Overlay

```ts
// Register the Viewport in the app root
<confirmOverlay.Viewport />

// Open it anywhere — returns a promise with the return value
const confirmed = await confirmOverlay.open('confirm-delete', {message: 'Delete this item?'})
if (confirmed) { ... }
```

### Key Points

- The `open` call must pass a **unique ID** (first argument) — it resolves a promise with whatever `setReturnValue` was called with
- The dialog must call `onOpenChange?.({open: false})` to close, not manage its own state
- The `Viewport` renders all active overlays — register it once in the layout root
- See `Docs/Dialogs` in Storybook for interactive examples

## Forms

Use [TanStack Form](https://tanstack.com/form/latest) with the custom field components registered in `form/index.ts`. Import `useAppForm` instead of TanStack's built-in hook:

```tsx
import {useAppForm} from '@/components/form'

function SignUpForm() {
  const form = useAppForm({
    defaultValues: { email: '', password: '' },
    onSubmit: async ({value}) => {
      await signUp(value)
    },
  })

  return (
    <form.Field field={f => f.values.email} validators={{onChange: z.string().email()}}>
      {field => <field.TextField label="Email" type="email" />}
    </form.Field>
    <form.Field field={f => f.values.password} validators={{onChange: z.string().min(8)}}>
      {field => <field.TextField label="Password" type="password" />}
    </form.Field>
    <form.SubmitButton />
    <form.FormError />
  )
}
```

Field components (`field.TextField`) are available because they were registered in `form/index.ts`. To add a new field type, create the component and register it (see [Creating Components](./creating-components.md#form-components)).

See `Docs/Forms` in Storybook for interactive examples of form setup, validation errors, and layouts.
