import * as z from 'zod'

import {runMutation} from '../../zero/zero-access'
import {forEachItem} from '../batch'
import {defineTool} from '../define-tool'
import {McpToolError} from '../errors'
import {findKeys, resolveLanguage, resolveNamespaceId, resolveProject, type KeyReference} from '../resolve'
import {KeyName, NamespaceName, ProjectSlug} from './read.tools'

export const createKeys = defineTool({
  name: 'create_keys',
  title: 'Create keys',
  description:
    'Creates keys, up to 100 per call, optionally with their first translations (usually the base language). Existing keys are reported, not changed: search with get_keys or search_keys first. Maintainers only.',
  scope: 'localy:write',
  annotations: {openWorldHint: false},
  input: z.object({
    project: ProjectSlug,
    keys: z
      .array(
        z.object({
          key: KeyName,
          namespace: NamespaceName,
          description: z.string().max(500).optional().describe('Context for translators: where and how it is used.'),
          translations: z
            .record(z.string(), z.string().max(10_000))
            .optional()
            .describe('Translations by language code, e.g. `{"en": "Save"}`.'),
        })
      )
      .min(1)
      .max(100),
  }),
  async run(args, ctx) {
    const project = await resolveProject(ctx, args.project)
    const existing = await findKeys(project, args.keys)
    const createdInThisCall = new Set<string>()

    return forEachItem(args.keys, {
      label: item => ({key: item.key, namespace: item.namespace ?? null}),
      async run(item) {
        const namespaceId = resolveNamespaceId(project, item.namespace)
        const identity = `${namespaceId}/${item.key}`
        if (existing.find(item) || createdInThisCall.has(identity)) {
          throw new McpToolError('This key already exists. Use set_translations or update_key to change it.')
        }

        await runMutation(ctx, {
          mutator: mutators => mutators.translationKeys.create,
          args: {
            id: crypto.randomUUID(),
            projectId: project.id,
            namespaceId,
            name: item.key,
            description: item.description ?? null,
            translations: Object.entries(item.translations ?? {})
              .filter(([, value]) => value !== '')
              .map(([code, value]) => ({
                id: crypto.randomUUID(),
                languageId: resolveLanguage(project, code).id,
                value,
              })),
          },
        })
        createdInThisCall.add(identity)
      },
    })
  },
})

export const updateKey = defineTool({
  name: 'update_key',
  title: 'Update key',
  description: 'Renames a key, moves it to another namespace, or changes its description. Maintainers only.',
  scope: 'localy:write',
  annotations: {idempotentHint: true, openWorldHint: false},
  input: z.object({
    project: ProjectSlug,
    key: KeyName,
    namespace: NamespaceName,
    new_name: KeyName.optional(),
    new_namespace: z
      .string()
      .nullish()
      .describe('Namespace to move the key to; null for the default namespace; omit to keep it.'),
    description: z.string().max(500).nullish().describe('New description; null removes it; omit to keep it.'),
  }),
  async run(args, ctx) {
    const hasChanges = args.new_name !== undefined || args.new_namespace !== undefined || args.description !== undefined
    if (!hasChanges) {
      throw new McpToolError('Nothing to change: pass new_name, new_namespace or description.')
    }

    const project = await resolveProject(ctx, args.project)
    const target: KeyReference = {
      key: args.new_name ?? args.key,
      namespace: args.new_namespace === undefined ? args.namespace : args.new_namespace,
    }
    const keys = await findKeys(project, [{key: args.key, namespace: args.namespace}, target])
    const key = keys.get({key: args.key, namespace: args.namespace})

    const conflicting = keys.find(target)
    if (conflicting && conflicting.id !== key.id) {
      throw new McpToolError(`A key named "${target.key}" already exists there. Pick another name or namespace.`)
    }

    await runMutation(ctx, {
      mutator: mutators => mutators.translationKeys.update,
      args: {
        id: key.id,
        name: args.new_name,
        namespaceId: args.new_namespace === undefined ? undefined : resolveNamespaceId(project, args.new_namespace),
        description: args.description,
      },
    })
    return {key: target.key, namespace: target.namespace ?? null}
  },
})

export const deleteKeys = defineTool({
  name: 'delete_keys',
  title: 'Delete keys',
  description:
    'Deletes keys and all of their translations, up to 100 per call. This cannot be undone. Maintainers only.',
  scope: 'localy:write',
  annotations: {destructiveHint: true, idempotentHint: true, openWorldHint: false},
  input: z.object({
    project: ProjectSlug,
    keys: z
      .array(z.object({key: KeyName, namespace: NamespaceName}))
      .min(1)
      .max(100),
  }),
  async run(args, ctx) {
    const project = await resolveProject(ctx, args.project)
    const keys = await findKeys(project, args.keys)

    return forEachItem(args.keys, {
      label: item => ({key: item.key, namespace: item.namespace ?? null}),
      run: async item =>
        runMutation(ctx, {mutator: mutators => mutators.translationKeys.delete, args: {id: keys.get(item).id}}),
    })
  },
})

export const createNamespace = defineTool({
  name: 'create_namespace',
  title: 'Create namespace',
  description: 'Creates a namespace; each one is published as its own folder of files. Maintainers only.',
  scope: 'localy:write',
  annotations: {openWorldHint: false},
  input: z.object({project: ProjectSlug, name: z.string().describe('Letters, numbers, dots, dashes and underscores.')}),
  async run(args, ctx) {
    const project = await resolveProject(ctx, args.project)
    if (project.namespaces.some(namespace => namespace.name === args.name)) {
      throw new McpToolError(`Namespace "${args.name}" already exists.`)
    }

    await runMutation(ctx, {
      mutator: mutators => mutators.namespaces.create,
      args: {
        id: crypto.randomUUID(),
        projectId: project.id,
        name: args.name,
      },
    })
    return {namespace: args.name}
  },
})

export const keyTools = [createKeys, updateKey, deleteKeys, createNamespace]
