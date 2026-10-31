import * as z from 'zod'

import {McpToolError} from './errors'

/** Keys are paged by (name, id); the cursor is that position, opaque to the agent. */
const KeyPosition = z.object({id: z.string(), name: z.string()})
export type KeyPosition = z.infer<typeof KeyPosition>

export const Cursor = z.string().optional().describe('`next_cursor` from the previous page.')

export function encodeCursor(position: KeyPosition) {
  return Buffer.from(JSON.stringify(position)).toString('base64url')
}

export function decodeCursor(cursor: string | undefined) {
  if (!cursor) return undefined
  try {
    return KeyPosition.parse(JSON.parse(Buffer.from(cursor, 'base64url').toString()))
  } catch {
    throw new McpToolError('Invalid cursor. Pass `next_cursor` from the previous page unchanged, or omit it.')
  }
}

/** The cursor for the next page, when this page came back full. */
export function nextCursor<Row extends KeyPosition>(rows: readonly Row[], limit: number) {
  const last = rows.at(-1)
  return rows.length === limit && last ? encodeCursor({id: last.id, name: last.name}) : null
}
