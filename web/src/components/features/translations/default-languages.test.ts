import type {Language} from 'server/zero/schema'
import {describe, expect, test} from 'vitest'

import {defaultLanguages} from './default-languages'

function language(id: string, isBase = false) {
  return {id, code: id, name: id, isBase} as Language
}

const languages = [language('en', true), language('de'), language('fr')]

describe('defaultLanguages', () => {
  test('shows translators the base language and their assigned languages', () => {
    const visible = defaultLanguages({languages, role: 'translator', assignedLanguageIds: ['de']})

    expect(visible.map(language => language.id)).toEqual(['en', 'de'])
  })

  test('shows every language to translators without assignments', () => {
    expect(defaultLanguages({languages, role: 'translator', assignedLanguageIds: []})).toEqual(languages)
  })

  test('ignores assignments for other roles', () => {
    expect(defaultLanguages({languages, role: 'maintainer', assignedLanguageIds: ['de']})).toEqual(languages)
  })
})
