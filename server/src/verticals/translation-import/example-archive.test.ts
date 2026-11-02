import {describe, expect, test} from 'vitest'

import {collectImportFiles} from './collect-files'
import {buildExampleArchive, EXAMPLE_ARCHIVE_NAME} from './example-archive'
import {parseTranslationFiles} from './parse-files'

describe('buildExampleArchive', () => {
  test('imports without errors', async () => {
    const archive = new File([new Uint8Array(buildExampleArchive())], EXAMPLE_ARCHIVE_NAME)
    const files = await collectImportFiles([{path: EXAMPLE_ARCHIVE_NAME, file: archive}])
    const {entries, errors} = parseTranslationFiles(files)

    expect(errors).toEqual([])
    expect(new Set(entries.map(entry => entry.languageCode))).toEqual(new Set(['en', 'de']))
    expect(entries).toContainEqual({languageCode: 'en', namespaceName: 'checkout', keyName: 'pay', value: 'Pay now'})
    expect(entries).toContainEqual({languageCode: 'en', namespaceName: null, keyName: 'home.title', value: 'Welcome'})
  })
})
