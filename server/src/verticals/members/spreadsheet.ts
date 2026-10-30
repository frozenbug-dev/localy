import {parseCsvObjects} from 'hucre/csv'
import {readXlsxObjects} from 'hucre/xlsx'

import {errors} from '../../lib/errors/catalog'

export type SpreadsheetCell = string | number | boolean | Date | null

export interface SpreadsheetData {
  headers: string[]
  rows: Record<string, SpreadsheetCell>[]
}

export async function readSpreadsheet(file: File): Promise<SpreadsheetData> {
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()

  if (name.endsWith('.xlsx') || type.includes('spreadsheetml') || type === 'application/vnd.ms-excel') {
    const {data, headers} = await readXlsxObjects(await file.arrayBuffer(), {sheet: 0})
    return {headers, rows: data}
  }

  if (name.endsWith('.csv') || type === 'text/csv') {
    const {data, headers} = parseCsvObjects(await file.text())
    return {headers, rows: data}
  }

  throw errors.INVALID_IMPORT({
    message: 'Unsupported file format. Please upload a .csv or .xlsx file.',
  })
}
