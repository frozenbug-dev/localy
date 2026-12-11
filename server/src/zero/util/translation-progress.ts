// Kept free of drizzle imports: the web app imports it through `zero/schema`.

interface ProgressInput {
  keyCount: number | null
  /** Every language of the project; the base language is left out, as it's the developers' own text. */
  languages: readonly {isBase: boolean | null}[]
  /** Non-base translations with a value. */
  translatedCount: number
  /** Non-base translations a person reviewed. */
  verifiedCount: number
}

/**
 * How far a project's translations are, over its key × non-base-language cells: translated (verified or not) and
 * verified. `null` when there's nothing to translate (no keys, or only the base language).
 */
export function translationProgress({keyCount, languages, translatedCount, verifiedCount}: ProgressInput) {
  const targetLanguageCount = languages.filter(language => !language.isBase).length
  const totalCells = (keyCount ?? 0) * targetLanguageCount
  if (totalCells === 0) return null

  return {
    totalCells,
    translatedCount,
    verifiedCount,
    translatedPercent: percentOf(translatedCount, totalCells),
    verifiedPercent: percentOf(verifiedCount, totalCells),
  }
}

export type TranslationProgress = NonNullable<ReturnType<typeof translationProgress>>

function percentOf(count: number, total: number) {
  return Math.min(100, Math.floor((count / total) * 100))
}
