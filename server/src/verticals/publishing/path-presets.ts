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
