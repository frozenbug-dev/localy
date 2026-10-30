import {z} from 'zod'

import {errors} from '../../lib/errors/catalog'
import {readSpreadsheet, type SpreadsheetCell} from './spreadsheet'

export async function parseImportFile(file: File): Promise<ParsedImportFile> {
  const {headers, rows} = await readSpreadsheet(file)
  const columns = resolveColumns(headers)

  const parsed: ParsedImportFile = {rows: [], errors: []}

  for (const [index, row] of rows.entries()) {
    // +2 because row 1 is the header and we want to display the errors indexed by 1 instead of 0
    const rowNumber = index + 2
    const candidate = {
      fullName: cellToString(row[columns.fullName]),
      email: cellToString(row[columns.email]).toLowerCase(),
    }

    const result = importMemberRowSchema.safeParse(candidate)
    if (result.success) {
      parsed.rows.push({rowNumber, ...result.data})
    } else {
      parsed.errors.push({
        row: rowNumber,
        email: candidate.email || undefined,
        reason: result.error.issues[0]?.message ?? 'Invalid row',
      })
    }
  }

  return parsed
}

const importMemberRowSchema = z.object({
  fullName: z.string().min(1, 'Full Name is required'),
  email: z.email('Invalid email'),
})

export type ImportMemberRow = z.infer<typeof importMemberRowSchema>

export interface ImportRowError {
  row: number
  email?: string
  reason: string
}

export interface ParsedImportFile {
  rows: (ImportMemberRow & {rowNumber: number})[]
  errors: ImportRowError[]
}

const REQUIRED_COLUMNS = ['full name', 'email'] as const

function normalizeHeader(header: string) {
  return header
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, ' ')
}

function cellToString(value: SpreadsheetCell) {
  return value === null || value === undefined ? '' : String(value).trim()
}

function resolveColumns(headers: string[]) {
  const normalized = headers.map(normalizeHeader)

  const missing = REQUIRED_COLUMNS.filter(name => normalized.indexOf(name) === -1)
  if (missing.length > 0) {
    throw errors.INVALID_IMPORT({
      message: `Missing required column(s): ${missing.join(', ')}. Expected columns: Full Name, Email (Username and Nickname are optional).`,
    })
  }

  return {
    fullName: headers[normalized.indexOf('full name')],
    email: headers[normalized.indexOf('email')],
  }
}
