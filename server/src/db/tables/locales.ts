// Kept free of drizzle and Node imports: the web app imports it, and it runs in the browser. It only
// needs `Intl`, so the stored language names are the same whether the app or the MCP server adds one.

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

/** Describes any valid BCP-47 tag; null when it isn't valid. */
export function describeLocale(input: string): LocaleOption | null {
  try {
    const [code] = Intl.getCanonicalLocales(input.trim())
    if (!code) return null
    return {code, name: displayNames.of(code) ?? code, region: new Intl.Locale(code).maximize().region}
  } catch {
    return null
  }
}

/** The code and name a language is stored with; callers only ask for the code and derive the name. */
export function languageFieldsFor(code: string) {
  const locale = describeLocale(code)
  if (!locale) throw new Error(`Not a valid language code: ${code}`)
  return {code: locale.code, name: locale.name}
}

/** Zod-friendly check for schemas. */
export function isLanguageCode(code: string) {
  return describeLocale(code) !== null
}
