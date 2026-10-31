import coverage from 'cldr-core/coverageLevels.json'
import defaults from 'cldr-core/defaultContent.json'

export interface LocaleOption {
  /** Canonical BCP-47 tag, e.g. `en-GB`. */
  code: string
  /** English display name, e.g. "British English"; stored as the language name. */
  name: string
  /** Region used for the flag, e.g. `GB` (`en` maximizes to `US`); numeric for areas like `419`. */
  region: string | undefined
}

// English names so the stored language name doesn't depend on who created it.
const displayNames = new Intl.DisplayNames(['en'], {type: 'language'})
// Same names, but undefined instead of the raw code when the browser doesn't know the language.
const knownLanguageNames = new Intl.DisplayNames(['en'], {type: 'language', fallback: 'none'})

/** Describes any valid BCP-47 tag (from the list or typed by hand); null when it isn't valid. */
export function describeLocale(input: string): LocaleOption | null {
  try {
    const [code] = Intl.getCanonicalLocales(input.trim())
    if (!code) return null
    return {code, name: displayNames.of(code) ?? code, region: new Intl.Locale(code).maximize().region}
  } catch {
    return null
  }
}

/** The code and name a language is stored with; forms only ask for the code and derive the name. */
export function languageFieldsFor(code: string) {
  const locale = describeLocale(code)
  if (!locale) throw new Error(`Not a valid language code: ${code}`)
  return {code: locale.code, name: locale.name}
}

/** Zod-friendly check for form schemas. */
export function isLanguageCode(code: string) {
  return describeLocale(code) !== null
}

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
