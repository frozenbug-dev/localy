import {
  defineMutator,
  defineMutators,
  type MutatorDefinition,
  type ReadonlyJSONValue,
  type Transaction,
} from '@rocicorp/zero'

import {mutators} from '../../zero/mutators'
import {languages} from '../../zero/mutators/language.mutators'
import {namespaces} from '../../zero/mutators/namespace.mutators'
import {translationKeys} from '../../zero/mutators/translation-key.mutators'
import {translations} from '../../zero/mutators/translation.mutators'
import {zql} from '../../zero/schema.gen'
import {markProjectChanged} from '../publishing/change-tracking'

/**
 * These mutators run on the server and are authoritative.
 *
 * If a mutation fails here, it will also fail in the client.
 *
 * You can override mutators with extra logic that only runs server-side,
 * and this is recommended any time there is logic that must be protected from client exposure.
 */
export const serverMutators = defineMutators(mutators, {
  // Mutators that change published translation files mark their project, so it gets republished.
  translations: {
    set: withPublish(translations.set, (tx, args) => projectOfKey(tx, args.keyId)),
  },
  translationKeys: {
    create: withPublish(translationKeys.create, async (_tx, args) => args.projectId),
    update: withPublish(translationKeys.update, (tx, args) => projectOfKey(tx, args.id)),
    delete: withPublish(translationKeys.delete, (tx, args) => projectOfKey(tx, args.id)),
  },
  namespaces: {
    // Only the name ends up in published files; icon and color changes don't need a republish.
    update: withPublish(namespaces.update, async (tx, args) =>
      args.name === undefined ? undefined : projectOfNamespace(tx, args.id)
    ),
    delete: withPublish(namespaces.delete, (tx, args) => projectOfNamespace(tx, args.id)),
  },
  languages: {
    update: withPublish(languages.update, (tx, args) => projectOfLanguage(tx, args.id)),
    delete: withPublish(languages.delete, (tx, args) => projectOfLanguage(tx, args.id)),
  },
})

type ProjectResolver<TArgs> = (tx: Transaction, args: TArgs) => Promise<string | undefined>

/** Runs the mutator, then marks its project as changed. The project is resolved first, as deletes remove the row. */
function withPublish<TInput extends ReadonlyJSONValue | undefined, TArgs extends ReadonlyJSONValue | undefined>(
  mutator: MutatorDefinition<TInput, TArgs>,
  resolveProjectId: ProjectResolver<TArgs>
) {
  return defineMutator(mutator.validator!, async ({tx, ctx, args}) => {
    const projectId = await resolveProjectId(tx, args)
    const result = await mutator.fn({tx, ctx, args})
    if (projectId) markProjectChanged(projectId)
    return result
  })
}

async function projectOfKey(tx: Transaction, keyId: string) {
  return (await tx.run(zql.translationKey.where('id', keyId).one()))?.projectId
}

async function projectOfNamespace(tx: Transaction, namespaceId: string) {
  return (await tx.run(zql.namespace.where('id', namespaceId).one()))?.projectId
}

async function projectOfLanguage(tx: Transaction, languageId: string) {
  return (await tx.run(zql.language.where('id', languageId).one()))?.projectId
}
