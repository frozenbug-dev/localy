# Infinite Scrolling

As we use Zero for loading and mutating data in real-time, it also makes sense to use infinite scrolling as a way to make the application feel instant. Infinite scrolling requires special handling both in client rendering and in Zero queries.

## Overview

We use `@rocicorp/zero-virtual` (v0.7+) to combine Zero's reactive queries with bidirectional virtualized rendering. The virtualizer manages which rows are currently visible and loads additional pages as the user scrolls, without rendering off-screen rows.

The reference implementation is in `web/src/components/features/members/members-list.tsx`. Follow its structure when building new infinite lists.

## Cursor Pagination in Zero Queries

Zero uses **keyset pagination** via `.start(cursor, {inclusive: false})`. Unlike offset-based pagination (which skips N rows and breaks when rows are added/removed), keyset pagination skips rows before a specific cursor position, making it stable under concurrent inserts and deletes.

### The Cursor

The cursor (`start` in our params) is an object containing **the sort key values of the row after which to continue**. A Zero query serving infinite scrolling must:

1. Accept a nullable `start` cursor parameter (typed as `TStartRow | null`; the virtualizer passes `null` when starting from the top)
2. Accept a `limit` for page size
3. Accept a `dir` for forward/backward direction
4. Always sort by `id` as a **secondary tiebreaker** after the primary sort field

Example from `server/src/zero/queries/member.queries.ts`:

```ts
const MemberStart = z.object({
  id: z.string(),
  createdAt: z.number(),
})
export type MemberStart = z.infer<typeof MemberStart>

export const ListMembersParams = z.object({
  limit: z.number().min(1).max(100).optional(),
  start: MemberStart.nullish(),
  dir: z.enum(['forward', 'backward']).default('forward'),
  sortField: z.enum(['createdAt', 'role']).default('createdAt'),
  sortDirection: z.enum(['asc', 'desc']).default('desc'),
})
```

In the query handler itself:

```ts
listMembers: defineQuery(ListMembersParams, ({args: {limit, start, dir, sortField, sortDirection}, ctx}) => {
  assertIsUser(ctx)

  const sortOrder = dir === 'forward' ? sortDirection : sortDirection === 'asc' ? 'desc' : 'asc'

  let q = zql.member
    .limit(limit ?? 50)
    .orderBy(sortField, sortOrder) // primary sort
    .orderBy('id', sortOrder) // tiebreaker

  if (start) {
    q = q.start(start, {inclusive: false})
  }

  return q.related('user').where('organizationId', ctx.organization.id)
})
```

### Why `id` Must Always Be in the Cursor and Sort Order

Two rows can have the same `createdAt` timestamp. Without `id` as a tiebreaker, Zero can't determine a stable ordering at the boundary, leading to skipped or duplicated rows when paginating. The `id` column provides a deterministic, unique second-level sort that guarantees every row has a well-defined position.

The `.orderBy('id', sortOrder)` is the server-side guarantee. The client-side `toStartRow` must include both the sort field and `id`:

```ts
function toStartRow(member: Member): MemberStart {
  return {id: member.id, createdAt: member.createdAt!}
}
```

### Switching Sort Fields

When switching from `createdAt` to another sort field (e.g., `role`), two things must change:

1. **The `MemberStart` type and `toStartRow`** must include the new sort field (alongside `id`)
2. **`listContextParams`** must have a new identity — this tells the virtualizer to discard its old anchor and scroll position, since the list is now ordered differently

The sort field change also affects the Zero query: `.orderBy(sortField, sortOrder)` uses the dynamic field, and `.orderBy('id', sortOrder)` stays as the constant tiebreaker.

### Forward vs Backward Scrolling

When scrolling **upward** (backward), the `dir` is `'backward'`. The query handler inverts the sort direction so the database returns the page in reverse, and `.start()` positions the cursor correctly. The virtualizer handles this transparently — your query just obeys the `dir` parameter:

```ts
const sortOrder = dir === 'forward' ? sortDirection : sortDirection === 'asc' ? 'desc' : 'asc'
```

## Using the Zero Virtualizer

Import from `@rocicorp/zero-virtual/react`:

```ts
import {
  rowAttributes,
  useHistoryScrollState,
  useZeroVirtualizer,
  type GetPageQueryOptions,
  type GetSingleQueryOptions,
} from '@rocicorp/zero-virtual/react'
```

### File-Level Setup

Define these as module constants or functions at the top of your component file:

```ts
function getRowKey(row: RowType) {
  return row.id
}

function toStartRow(row: RowType): StartRowType {
  return {id: row.id, createdAt: row.createdAt!}
}

const ESTIMATED_ROW_HEIGHT = 48

const listContextParams = {
  sortField: 'createdAt' as const,
  sortDirection: 'desc' as const,
}
```

- **`getRowKey`** — returns a stable unique key for each row (typically `row.id`). Used internally for item identity.
- **`toStartRow`** — maps a full row to the minimal cursor object needed for pagination. Must include all sort fields plus `id`.
- **`ESTIMATED_ROW_HEIGHT`** — the estimated height of a row. Rows are measured once rendered, so heights may vary (e.g. wrapping text or an inline editor); the estimate only sizes rows that haven't been rendered yet.
- **`listContextParams`** — identifies the current sort/filter context. **Must be referentially stable** (module constant or `useMemo`). A new identity triggers a full reset of the virtualizer's anchor and scroll position. Never use an inline object literal.

### Hook Setup

```ts
function MyList() {
  const parentRef = useRef<HTMLDivElement>(null)
  const [scrollState, onScrollStateChange] = useHistoryScrollState<StartRowType>()

  const {items, spaceBefore, spaceAfter, rowsEmpty, complete} = useZeroVirtualizer({
    listContextParams,
    getScrollElement: useCallback(() => parentRef.current, []),
    estimateSize: useCallback(() => ESTIMATED_ROW_HEIGHT, []),
    getRowKey,
    toStartRow,
    getPageQuery: useCallback(
      ({limit, start, dir, settled}: GetPageQueryOptions<StartRowType>) => ({
        query: queries.myQuery.listRows({
          limit,
          start,
          dir,
          sortField: listContextParams.sortField,
          sortDirection: listContextParams.sortDirection,
        }),
        options: {ttl: settled ? '5m' : '10s'},
      }),
      []
    ),
    getSingleQuery: useCallback(
      ({id, settled}: GetSingleQueryOptions) => ({
        query: queries.myQuery.getRow({id}),
        options: {ttl: settled ? '5m' : '10s'},
      }),
      []
    ),
    scrollState,
    onScrollStateChange,
  })
}
```

Key points:

- Always wrap callbacks in `useCallback`. Use an empty dependency array, or `[listContextParams]` when the query arguments come from it (e.g. filters from search params).
- `settled` is `true` once the list has been idle for `settleTime` (2s by default). Use a short TTL while scrolling and a longer one when settled.
- No casts are needed on `query` since v0.7 — `defineQuery` results are accepted as-is.
- `useHistoryScrollState<T>()` persists scroll position in the browser's Navigation API `history.state`, so back/forward navigation restores the user's position in the list.

### Rendering

The v0.6+ render model uses **normal document flow** — not absolute positioning:

```tsx
return (
  <div ref={parentRef} style={{overflow: 'auto', height: 'calc(100dvh - 280px)'}}>
    <div>
      <div style={{height: spaceBefore}} />

      {rowsEmpty && complete ? (
        <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">No items found</div>
      ) : (
        items.map(({index, key, row}) => (
          <div key={key} {...rowAttributes(index, key)}>
            {/* Render your row here. row is undefined while loading. */}
          </div>
        ))
      )}

      <div style={{height: spaceAfter}} />
    </div>
  </div>
)
```

The render structure:

1. **Outer scroll container** — gets `ref={parentRef}` and `overflow: 'auto'`. The virtualizer attaches here and measures the viewport.
2. **Inner content wrapper** — plain `<div>`, receives the spacers and items in document flow.
3. **`spaceBefore` spacer** — a `<div>` with `height: spaceBefore`. Stands in for unloaded rows above the viewport, so the scrollbar reflects the total list size.
4. **Items** — each gets `{...rowAttributes(index, key)}` which sets data attributes for scroll anchoring. The `row` field is `undefined` while the item is loading — render a skeleton in that case.
5. **`spaceAfter` spacer** — stands in for unloaded rows below.

The virtualizer automatically manages `overflow-anchor` on the scroll container based on the configured `anchoringMode`.

### Scroll State Persistence

`useHistoryScrollState<TStartRow>()` returns `[scrollState, onScrollStateChange]`. Pass both directly to `useZeroVirtualizer`. This stores the current anchor and scroll position in `window.history.state`, so:

- Browser back/forward restores the exact position in the list
- The stored `listContextParams` are compared (by JSON equality) to the current params — if they differ (e.g., sort changed), the old scroll state is discarded and the list resets to the top

### Complete vs Estimated Counts

- `complete` — `true` when all currently requested pages have finished loading
- `items.length` — the number of loaded rows (not the total). Use this to show a live count
- `rowsEmpty` — `true` when the query returned zero rows (list is genuinely empty). Combine with `complete` before showing "No items"
- Display approximate counts while loading: `!complete ? '~N members' : 'N members'`

## Other Capabilities (v0.7)

- **Dynamic row heights** — rows are measured, so they can wrap text or expand into an inline editor. Keep `estimateSize` close to the typical height.
- **`count`** — pass the exact total for a stable scrollbar. Get it from a separate `count()` query (see [Aggregates](./realtime-with-zero.md#aggregates-and-json-filters)) or a stored counter, and show an approximate count (`~N items`) while it loads.
- **`scrollToItem(id, {align})`** — brings a row into view, loading its page if needed. Combine with `firstVisibleItem()` / `lastVisibleItem()` for keyboard navigation (see `use-grid-keyboard-navigation.ts`). Set `scroll-padding-top` on the scroll container when it has a sticky header.
- **`onSettled`** — fires when scrolling stops; useful for deferred side effects such as syncing state to the URL.
- **Multiple lists on a page** — pass a distinct key to `useHistoryScrollState('myList')`.

## Avoid HTML Tables

Do not use `<table>`, `<thead>`, `<tbody>`, `<tr>`, or `<td>` elements inside a virtualized list. The virtualizer renders rows in normal document flow and uses `rowAttributes(index, key)` to stamp data attributes on each row for scroll anchoring. HTML table elements have rigid implicit layout structures (rows must be children of `tbody`, table cells have auto-sizing behavior) that conflict with virtual scrolling and fixed row heights.

Use `<div>` elements styled to look like table rows instead (CSS grid works well for multi-column rows, see the translations grid).

## Reference Implementation

The canonical examples are the members list (fixed-height rows) and the translations grid (`web/src/components/features/translations/translations-grid.tsx`: dynamic heights, filters in `listContextParams`, keyboard navigation). The members list:

- **Route:** `web/src/routes/$workspace/settings/members.tsx` — thin route file that imports the component and wraps it in layout
- **Component:** `web/src/components/features/members/members-list.tsx` — self-contained component with all virtualizer logic, rendering, and sub-components

Follow this structure when building a new infinite list:

1. A thin route file that renders `<SettingsPage><SettingsHeader /><MyListComponent /></SettingsPage>` (or equivalent layout)
2. A feature component in `web/src/components/features/<name>/` that owns all data fetching, virtualizer logic, and row rendering
