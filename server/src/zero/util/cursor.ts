import type {Query} from '@rocicorp/zero'
import * as z from 'zod'

export function applyCursor(base: Query<any, any, any>, input: Input) {
  let q = base

  if (input.cursor) {
    // the cursor must contain all fields that are sortable
    // even if you only sort by one of them
    const {direction: _direction, ...cursorFields} = input.cursor
    q = q.start({...cursorFields})
  }

  if (input.limit) {
    q = q.limit(input.limit)
  }

  const way = input.cursor?.direction || 'forward'
  const sortField = input.sort?.field || 'createdAt'
  const sortDir = input.sort?.dir || 'desc'

  // if we go forward, then we use the sort direction set by the user (i.e. scrolling down)
  // if we go backwards, we sort in the other way selected by the user (i.e. scrolling up)
  const direction = way === 'forward' ? sortDir : sortDir === 'asc' ? 'desc' : 'asc'
  q = q.orderBy(sortField, direction).orderBy('id', direction)

  return q
}

export const CursorDirections = {
  forward: 'forward',
  backward: 'backward',
} as const

export const Direction = z.enum([CursorDirections.forward, CursorDirections.backward]).default(CursorDirections.forward)

export const SortDirections = {
  asc: 'asc',
  desc: 'desc',
} as const

export const SortDir = z.enum([SortDirections.asc, SortDirections.desc]).default(SortDirections.desc)

interface BaseSort {
  field: string
  dir: 'asc' | 'desc'
}

interface BaseCursor {
  direction: (typeof CursorDirections)[keyof typeof CursorDirections]
}

interface Input {
  sort: BaseSort | undefined
  cursor: BaseCursor | undefined
  limit: number | undefined
}
