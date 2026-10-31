import coverage from 'cldr-core/coverageLevels.json'
import defaults from 'cldr-core/defaultContent.json'
import {describeLocale, type LocaleOption} from 'server/zero/schema'

// Naming lives in the server package so the MCP server derives the same language names.
export {describeLocale, isLanguageCode, languageFieldsFor, type LocaleOption} from 'server/zero/schema'

// Undefined instead of the raw code when the browser doesn't know the language.
const knownLanguageNames = new Intl.DisplayNames(['en'], {type: 'language', fallback: 'none'})

const modernCodes = new Set(
  Object.entries(coverage.effectiveCoverageLevels)
    .filter(([, level]) => level === 'modern')
    .map(([code]) => code)
)

// CLDR leaves out "default content" locales because they equal their parent (en-US is en, pt-BR is
// pt), but apps commonly use them, so they're offered too.
const defaultContentCodes = defaults.defaultContent.filter(code => modernCodes.has(parentCode(code)))

/** Locales with "modern" CLDR coverage plus their default-content variants (en, en-US, en-GB, pt-BR…), sorted by name. */
export const localeOptions: LocaleOption[] = [...modernCodes, ...defaultContentCodes]
  // Languages the browser can't name would show as "dsb (Germany)"; they can still be typed as codes.
  .filter(code => knownLanguageNames.of(new Intl.Locale(code).language) !== undefined)
  .map(code => describeLocale(code))
  .filter(locale => locale !== null)
  .sort((first, second) => first.name.localeCompare(second.name))

function parentCode(code: string) {
  return code.split('-').slice(0, -1).join('-')
}
