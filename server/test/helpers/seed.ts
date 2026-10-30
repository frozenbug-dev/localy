import {db} from '../../src/db/client'

export async function insertInto(table: unknown, values: Record<string, unknown>) {
  const [row] = await db
    .insert(table as never)
    .values(values as never)
    .returning()
  return row
}
