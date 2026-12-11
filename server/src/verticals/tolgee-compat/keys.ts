import * as z from 'zod'

import type {ApiKeyPrincipal} from '../api-keys'
import {runMutations} from '../zero/zero-access'
import {findKey, findNamespaceId, findProjectKey, listProjectLanguages, type ProjectLanguage} from './project-data'
import {tolgeeErrors} from './tolgee-error'

// Request bodies of Tolgee's key endpoints. Tags, states, screenshots, plurals and character limits are dropped:
// the SDK only offers them with scopes Localy never grants (see `toPermissionsModel`).
const KeyFields = {
  name: z.string(),
  namespace: z.string().optional(),
  /** ICU messages by language code. */
  translations: z.record(z.string(), z.string()).default({}),
}
export const CreateKeyBody = z.object(KeyFields)
export const UpdateKeyBody = z.object(KeyFields)
export type CreateKeyBody = z.infer<typeof CreateKeyBody>
export type UpdateKeyBody = z.infer<typeof UpdateKeyBody>

/** Creates the key with its first translations, and its namespace when the project doesn't have it yet. */
export async function createKey(principal: ApiKeyPrincipal, body: CreateKeyBody) {
  const projectId = principal.project.id
  const languages = await listProjectLanguages(projectId)
  const existingNamespaceId = await findNamespaceId({projectId, name: body.namespace})
  if (
    existingNamespaceId !== undefined &&
    (await findKey({projectId, namespaceId: existingNamespaceId, name: body.name}))
  ) {
    throw tolgeeErrors.keyExists()
  }

  const keyId = crypto.randomUUID()
  await runMutations(principal.authContext, async run => {
    const namespaceId = await namespaceIdOrCreate({principal, run, existingNamespaceId, name: body.namespace})
    await run({
      mutator: mutators => mutators.translationKeys.create,
      args: {
        id: keyId,
        projectId,
        namespaceId,
        name: body.name,
        translations: Object.entries(body.translations)
          .filter(([, value]) => value !== '')
          .map(([code, value]) => ({id: crypto.randomUUID(), languageId: languageIdOf(languages, code), value})),
      },
    })
  })

  return {id: keyId, name: body.name, namespace: body.namespace || undefined}
}

/** Saves the editor's changes: the translations it sends, and the namespace when it was switched. */
export async function updateKey(principal: ApiKeyPrincipal, {keyId, body}: {keyId: string; body: UpdateKeyBody}) {
  const projectId = principal.project.id
  const existing = await findProjectKey({projectId, keyId})
  if (!existing) throw tolgeeErrors.keyNotFound()

  const languages = await listProjectLanguages(projectId)
  const existingNamespaceId = await findNamespaceId({projectId, name: body.namespace})

  await runMutations(principal.authContext, async run => {
    const namespaceId = await namespaceIdOrCreate({principal, run, existingNamespaceId, name: body.namespace})
    if (body.name !== existing.key.name || namespaceId !== existing.key.namespaceId) {
      await run({
        mutator: mutators => mutators.translationKeys.update,
        args: {id: keyId, name: body.name, namespaceId},
      })
    }

    for (const [code, value] of Object.entries(body.translations)) {
      await run({
        mutator: mutators => mutators.translations.set,
        args: {id: crypto.randomUUID(), keyId, languageId: languageIdOf(languages, code), value, source: 'integration'},
      })
    }
  })

  return {id: keyId, name: body.name, namespace: body.namespace || undefined}
}

type Run = Parameters<Parameters<typeof runMutations>[1]>[0]

interface NamespaceResolution {
  principal: ApiKeyPrincipal
  run: Run
  /** From `findNamespaceId`: `null` is the default namespace, `undefined` a name the project doesn't have yet. */
  existingNamespaceId: string | null | undefined
  name: string | undefined
}

async function namespaceIdOrCreate({principal, run, existingNamespaceId, name}: NamespaceResolution) {
  if (existingNamespaceId !== undefined || !name) return existingNamespaceId ?? null

  const id = crypto.randomUUID()
  await run({mutator: mutators => mutators.namespaces.create, args: {id, projectId: principal.project.id, name}})
  return id
}

function languageIdOf(languages: ProjectLanguage[], code: string) {
  const projectLanguage = languages.find(candidate => candidate.code === code)
  if (!projectLanguage) throw tolgeeErrors.languageNotFound(code)
  return projectLanguage.id
}
