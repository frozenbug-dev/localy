import {writeXlsx} from 'hucre/xlsx'
import {describe, expect, test} from 'vitest'

import {parseImportFile} from './parse-import-file'

function csvFile(contents: string, name = 'members.csv') {
  return new File([contents], name, {type: 'text/csv'})
}

async function xlsxFile(rows: (string | number)[][]) {
  const buffer = await writeXlsx({sheets: [{name: 'Sheet1', rows}]})
  return new File([buffer.slice()], 'members.xlsx', {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
}

describe('parseImportFile', () => {
  test('parses a CSV with the expected columns case-insensitively', async () => {
    const file = csvFile('full name,email,username,nickname\nJohn Doe,john@example.com,johndoe,Jay\n')

    const {rows, errors} = await parseImportFile(file)

    expect(errors).toHaveLength(0)
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({rowNumber: 2, fullName: 'John Doe', email: 'john@example.com'})
  })

  test('parses an XLSX file', async () => {
    const file = await xlsxFile([
      ['Full Name', 'Email'],
      ['Jane Doe', 'jane@example.com'],
    ])

    const {rows, errors} = await parseImportFile(file)

    expect(errors).toHaveLength(0)
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({rowNumber: 2, fullName: 'Jane Doe', email: 'jane@example.com'})
  })

  test('rejects a file missing the required columns', async () => {
    const file = csvFile('name,email\nJohn Doe,john@example.com\n')

    await expect(parseImportFile(file)).rejects.toThrow('Missing required column(s): full name')
  })

  test('rejects an unsupported file format', async () => {
    const file = new File(['not a spreadsheet'], 'members.txt', {type: 'text/plain'})

    await expect(parseImportFile(file)).rejects.toThrow('Unsupported file format')
  })

  test('parses an empty CSV into no rows', async () => {
    const file = csvFile('full name,email\n')

    const {rows, errors} = await parseImportFile(file)

    expect(rows).toHaveLength(0)
    expect(errors).toHaveLength(0)
  })

  test('reports rows with an invalid email as errors', async () => {
    const file = csvFile('full name,email\nJohn Doe,not-an-email\n')

    const {rows, errors} = await parseImportFile(file)

    expect(rows).toHaveLength(0)
    expect(errors).toHaveLength(1)
    expect(errors[0]).toMatchObject({row: 2, email: 'not-an-email'})
  })
})
