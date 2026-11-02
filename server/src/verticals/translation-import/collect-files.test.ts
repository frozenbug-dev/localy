import {strToU8, zipSync} from 'fflate'
import {describe, expect, test} from 'vitest'

import {collectImportFiles} from './collect-files'

function upload(path: string, content: BlobPart) {
  return {path, file: new File([content], path.split('/').at(-1)!)}
}

function paths(files: {path: string}[]) {
  return files.map(file => file.path).sort()
}

describe('collectImportFiles', () => {
  test('removes the picked folder from every path', async () => {
    const files = await collectImportFiles([upload('locales/en.json', '{}'), upload('locales/common/de.json', '{}')])

    expect(paths(files)).toEqual(['common/de.json', 'en.json'])
  })

  test('keeps paths without a shared folder as they are', async () => {
    const files = await collectImportFiles([upload('en.json', '{}'), upload('common/en.json', '{}')])

    expect(paths(files)).toEqual(['common/en.json', 'en.json'])
  })

  test('expands zip archives and drops other files, hidden files and macOS metadata', async () => {
    const archive = zipSync({
      'locales/en.json': strToU8('{"a": "A"}'),
      'locales/common/en.json': strToU8('{}'),
      'locales/README.md': strToU8('# readme'),
      'locales/.hidden.json': strToU8('{}'),
      '__MACOSX/locales/._en.json': strToU8(''),
    })

    const files = await collectImportFiles([
      upload('translations.zip', new Uint8Array(archive)),
      upload('notes.txt', 'x'),
    ])

    expect(paths(files)).toEqual(['common/en.json', 'en.json'])
    expect(files.find(file => file.path === 'en.json')?.content).toBe('{"a": "A"}')
  })

  test('rejects files that are not zip archives', async () => {
    await expect(collectImportFiles([upload('broken.zip', 'not a zip')])).rejects.toThrow('not a valid zip')
  })
})
