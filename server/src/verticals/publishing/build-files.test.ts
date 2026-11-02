import {describe, expect, test} from 'vitest'

import {groupIntoFiles, type TranslationRow} from './build-files'
import {parseTolgeePath, pathPresets} from './path-presets'

function row(overrides: Partial<TranslationRow>): TranslationRow {
  return {languageCode: 'en', namespaceName: null, keyName: 'title', value: 'Title', ...overrides}
}

describe('groupIntoFiles', () => {
  test('writes the default namespace to the root and named namespaces to folders (tolgee)', () => {
    const files = groupIntoFiles(
      [
        row({keyName: 'a', value: 'A'}),
        row({keyName: 'b', value: 'B', namespaceName: 'common'}),
        row({keyName: 'a', value: 'A (de)', languageCode: 'de'}),
      ],
      'tolgee'
    )

    expect(Object.fromEntries(files)).toEqual({
      'en.json': '{"a":"A"}',
      'common/en.json': '{"b":"B"}',
      'de.json': '{"a":"A (de)"}',
    })
  })

  test('keeps dotted key names flat', () => {
    const files = groupIntoFiles([row({keyName: 'home.title', value: 'Hello'})], 'tolgee')

    expect(files.get('en.json')).toBe('{"home.title":"Hello"}')
  })

  test('produces no files without translations', () => {
    expect(groupIntoFiles([], 'tolgee').size).toBe(0)
  })
})

describe('parseTolgeePath', () => {
  test('reverses the tolgee preset', () => {
    for (const file of [
      {languageCode: 'en', namespaceName: null},
      {languageCode: 'de-AT', namespaceName: 'common'},
    ]) {
      expect(parseTolgeePath(pathPresets.tolgee(file))).toEqual(file)
    }
  })
})
