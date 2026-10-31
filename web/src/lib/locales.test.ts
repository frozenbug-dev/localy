import {describe, expect, test} from 'vitest'

import {describeLocale, localeOptions} from './locales'

// Same rule as the server's `LanguageCode` schema (server/src/zero/mutators/language.mutators.ts).
const serverLanguageCode = /^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/

describe('describeLocale', () => {
  test('names locales in English', () => {
    expect(describeLocale('en-GB')?.name).toBe('British English')
    expect(describeLocale('pt-BR')?.name).toBe('Brazilian Portuguese')
    expect(describeLocale('zh-Hant-TW')?.name).toBe('Chinese (Traditional, Taiwan)')
  })

  test('canonicalizes typed codes', () => {
    expect(describeLocale(' en-gb ')?.code).toBe('en-GB')
  })

  test('picks the likely region for the flag', () => {
    expect(describeLocale('en')?.region).toBe('US')
    expect(describeLocale('es-419')?.region).toBe('419')
  })

  test('rejects invalid codes', () => {
    expect(describeLocale('not a locale')).toBeNull()
    expect(describeLocale('')).toBeNull()
  })
})

describe('localeOptions', () => {
  test('includes base languages and their regional variants', () => {
    const codes = localeOptions.map(locale => locale.code)
    expect(codes).toEqual(expect.arrayContaining(['en', 'en-GB', 'en-US', 'pt-BR', 'zh-Hant-TW']))
  })

  test('leaves out languages without a known name', () => {
    expect(localeOptions.filter(locale => locale.name.startsWith(`${locale.code.split('-')[0]} (`))).toEqual([])
  })

  test('only offers codes the server accepts', () => {
    expect(localeOptions.filter(locale => !serverLanguageCode.test(locale.code))).toEqual([])
  })
})
