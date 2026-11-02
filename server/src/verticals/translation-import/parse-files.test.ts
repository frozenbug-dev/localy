import {describe, expect, test} from 'vitest'

import {flattenTranslations, parseFileLocation, parseTranslationFiles} from './parse-files'

describe('parseFileLocation', () => {
  test('reads the default namespace from the root and named namespaces from folders', () => {
    expect(parseFileLocation('en.json')).toEqual({languageCode: 'en', namespaceName: null})
    expect(parseFileLocation('common/de-AT.json')).toEqual({languageCode: 'de-AT', namespaceName: 'common'})
  })

  test('canonicalizes language codes', () => {
    expect(parseFileLocation('pt-br.json')).toEqual({languageCode: 'pt-BR', namespaceName: null})
  })

  test('rejects paths outside the layout, unknown languages and invalid namespaces', () => {
    expect(parseFileLocation('a/b/en.json')).toHaveProperty('reason')
    expect(parseFileLocation('translations.json')).toHaveProperty('reason')
    expect(parseFileLocation('my namespace/en.json')).toHaveProperty('reason')
  })
})

describe('flattenTranslations', () => {
  test('turns nested objects into dotted keys and stringifies numbers and booleans', () => {
    expect(flattenTranslations({home: {title: 'Hi', count: 3}, enabled: true})).toEqual([
      {keyName: 'home.title', value: 'Hi'},
      {keyName: 'home.count', value: '3'},
      {keyName: 'enabled', value: 'true'},
    ])
  })

  test('reports arrays', () => {
    expect(flattenTranslations({list: ['a']})).toEqual([{keyName: 'list', reason: expect.any(String)}])
  })

  test('reads null as an untranslated (empty) value', () => {
    expect(flattenTranslations({later: null})).toEqual([{keyName: 'later', value: ''}])
  })
})

describe('parseTranslationFiles', () => {
  test('collects entries and skips empty and null values', () => {
    const {entries, errors} = parseTranslationFiles([
      {path: 'en.json', content: '{"save": "Save", "draft": "", "later": null}'},
      {path: 'common/de.json', content: '{"save": "Speichern"}'},
    ])

    expect(errors).toEqual([])
    expect(entries).toEqual([
      {languageCode: 'en', namespaceName: null, keyName: 'save', value: 'Save'},
      {languageCode: 'de', namespaceName: 'common', keyName: 'save', value: 'Speichern'},
    ])
  })

  test('reports invalid files and keys without dropping the valid ones', () => {
    const {entries, errors} = parseTranslationFiles([
      {path: 'en.json', content: '{"has space": "x", "ok": "Ok"}'},
      {path: 'fr.json', content: 'not json'},
      {path: 'de.json', content: '["a"]'},
    ])

    expect(entries).toEqual([{languageCode: 'en', namespaceName: null, keyName: 'ok', value: 'Ok'}])
    expect(errors).toEqual([
      {file: 'en.json', key: 'has space', reason: expect.any(String)},
      {file: 'fr.json', reason: expect.any(String)},
      {file: 'de.json', reason: expect.any(String)},
    ])
  })

  test('reads files with a byte order mark', () => {
    const {entries} = parseTranslationFiles([{path: 'en.json', content: '﻿{"a": "A"}'}])
    expect(entries).toHaveLength(1)
  })
})
