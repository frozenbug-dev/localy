import * as z from 'zod'

import {runMutation} from '../../zero/zero-access'
import {forEachItem} from '../batch'
import {defineTool} from '../define-tool'
import {findKeys, resolveLanguage, resolveProject} from '../resolve'
import {KeyName, NamespaceName, ProjectSlug} from './read.tools'

export const setTranslations = defineTool({
  name: 'set_translations',
  title: 'Set translations',
  description:
    'Writes translations, up to 100 per call. An empty value removes a translation. Translators can only write their assigned languages (see get_project); each item reports whether it was saved. Saved translations stay unverified until a person reviews them in Localy.',
  scope: 'localy:write',
  annotations: {idempotentHint: true, openWorldHint: false},
  input: z.object({
    project: ProjectSlug,
    translations: z
      .array(
        z.object({
          key: KeyName,
          namespace: NamespaceName,
          language: z.string().describe('Language code, e.g. `de` or `pt-BR`.'),
          value: z.string().max(10_000),
        })
      )
      .min(1)
      .max(100),
  }),
  async run(args, ctx) {
    const project = await resolveProject(ctx, args.project)
    const keys = await findKeys(project, args.translations)

    return forEachItem(args.translations, {
      label: item => ({key: item.key, namespace: item.namespace ?? null, language: item.language}),
      run: async item =>
        runMutation(ctx, {
          mutator: mutators => mutators.translations.set,
          args: {
            id: crypto.randomUUID(),
            keyId: keys.get(item).id,
            languageId: resolveLanguage(project, item.language).id,
            value: item.value,
            source: 'integration',
          },
        }),
    })
  },
})

export const translateTools = [setTranslations]
