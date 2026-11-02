import {strToU8, zipSync} from 'fflate'

export const EXAMPLE_ARCHIVE_NAME = 'localy-import-example.zip'

/**
 * Shows each import rule once: a file per language, a folder per namespace, and nested objects that become dotted
 * keys (`home.title`). The `translations/` wrapper folder is removed on import, like any folder all files share.
 */
const EXAMPLE_FILES: Record<string, Record<string, unknown>> = {
  'translations/en.json': {
    save: 'Save',
    home: {title: 'Welcome', subtitle: 'Everything you need, in one place.'},
  },
  'translations/de.json': {
    save: 'Speichern',
    home: {title: 'Willkommen', subtitle: 'Alles, was du brauchst, an einem Ort.'},
  },
  'translations/checkout/en.json': {pay: 'Pay now', total: 'Total'},
  'translations/checkout/de.json': {pay: 'Jetzt bezahlen', total: 'Gesamt'},
}

/** A zip of the example files, pretty-printed so they're easy to edit and import back. */
export function buildExampleArchive() {
  const entries = Object.fromEntries(
    Object.entries(EXAMPLE_FILES).map(([path, translations]) => [
      path,
      strToU8(`${JSON.stringify(translations, null, 2)}\n`),
    ])
  )
  return zipSync(entries)
}
