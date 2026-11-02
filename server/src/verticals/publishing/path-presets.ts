import type {PublishPathPreset} from '../../db/tables/publish-presets'

export interface TranslationFile {
  languageCode: string
  /** Null for keys in the default namespace. */
  namespaceName: string | null
}

export const pathPresets: Record<PublishPathPreset, (file: TranslationFile) => string> = {
  /** Same layout as Tolgee's content delivery, so its `BackendFetch` plugin works unchanged. */
  tolgee: ({languageCode, namespaceName}) =>
    namespaceName ? `${namespaceName}/${languageCode}.json` : `${languageCode}.json`,
}

/**
 * Reverses `pathPresets.tolgee`: `en.json` is the default namespace, `common/en.json` the `common` namespace.
 * The language code and namespace name come back unvalidated; null when the path doesn't fit the layout.
 */
export function parseTolgeePath(path: string): TranslationFile | null {
  const segments = path.split('/')
  const fileName = segments.at(-1)
  if (segments.length > 2 || !fileName?.endsWith('.json')) return null

  const languageCode = fileName.slice(0, -'.json'.length)
  const namespaceName = segments.length === 2 ? segments[0]! : null
  if (!languageCode || namespaceName === '') return null

  return {languageCode, namespaceName}
}
