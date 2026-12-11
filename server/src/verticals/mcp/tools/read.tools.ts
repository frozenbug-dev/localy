import * as z from 'zod'

import {queries} from '../../../zero/queries'
import {translationProgress, type ProjectWithRelations, type UserAuthContext} from '../../../zero/schema'
import {isOrganizationAdmin} from '../../../zero/util/project-access'
import {Publishing} from '../../publishing'
import {runQuery} from '../../zero/zero-access'
import {defineAccountTool, defineTool} from '../define-tool'
import {listMissingTranslations} from '../missing-translations'
import {Cursor, decodeCursor, nextCursor} from '../pagination'
import {presentKey} from '../present'
import {findKeys, resolveLanguage, resolveNamespaceId, resolveProject} from '../resolve'
import {listUserWorkspaces} from '../workspace-context'

const readOnly = {readOnlyHint: true, openWorldHint: false}

export const ProjectSlug = z.string().describe('Project slug (see list_projects).')
export const KeyName = z.string().describe('Key name, e.g. `home.title`.')
export const NamespaceName = z.string().nullish().describe('Namespace name; omit or null for the default namespace.')

export const listWorkspaces = defineAccountTool({
  name: 'list_workspaces',
  title: 'List workspaces',
  description: 'Lists the workspaces you belong to. Other tools take a workspace slug when you belong to several.',
  scope: 'localy:read',
  annotations: readOnly,
  input: z.object({}),
  async run(_args, principal) {
    const workspaces = await listUserWorkspaces(principal.userId)
    return {workspaces: workspaces.map(({slug, name, role}) => ({slug, name, role}))}
  },
})

export const listProjects = defineTool({
  name: 'list_projects',
  title: 'List projects',
  description:
    'Lists the projects you can see, with their languages and how much is translated and verified (percent of keys × non-base languages).',
  scope: 'localy:read',
  annotations: readOnly,
  input: z.object({}),
  async run(_args, ctx) {
    const projects = await runQuery(tx => tx.run(queries.projectQueries.listProjects.fn({args: undefined, ctx})))
    const progressOf = await loadProgress(ctx)
    return {
      projects: projects.map(project => ({
        slug: project.slug,
        name: project.name,
        description: project.description,
        languages: project.languages.map(language => language.code),
        base_language: project.languages.find(language => language.isBase)?.code ?? null,
        key_count: project.keyCount,
        ...progressOf(project),
      })),
    }
  },
})

export const getProject = defineTool({
  name: 'get_project',
  title: 'Get project',
  description:
    "A project's languages and namespaces, plus your role and the languages you can translate. Start here before reading or changing keys.",
  scope: 'localy:read',
  annotations: readOnly,
  input: z.object({project: ProjectSlug}),
  async run(args, ctx) {
    const project = await resolveProject(ctx, args.project)
    const role = roleIn(ctx, project)
    const progressOf = await loadProgress(ctx)
    return {
      slug: project.slug,
      name: project.name,
      description: project.description,
      base_language: project.languages.find(language => language.isBase)?.code ?? null,
      languages: project.languages.map(language => ({
        code: language.code,
        name: language.name,
        is_base: language.isBase,
      })),
      namespaces: project.namespaces.map(namespace => namespace.name),
      key_count: project.keyCount,
      ...progressOf(project),
      your_role: role,
      languages_you_can_translate: translatableLanguages(project, role),
    }
  },
})

export const searchKeys = defineTool({
  name: 'search_keys',
  title: 'Search keys',
  description:
    'Finds keys whose name contains `query`, with their description, translations and `unverified` languages (translated but not yet reviewed by a person). Use it before creating keys, to reuse existing ones.',
  scope: 'localy:read',
  annotations: readOnly,
  input: z.object({
    project: ProjectSlug,
    query: z.string().max(255).optional().describe('Part of the key name; omit to list every key.'),
    namespace: z
      .string()
      .nullish()
      .describe('Only keys in this namespace; null for the default namespace; omit for all namespaces.'),
    languages: z.array(z.string()).optional().describe('Language codes to include translations for; default all.'),
    limit: z.number().int().min(1).max(100).default(50),
    cursor: Cursor,
  }),
  async run(args, ctx) {
    const project = await resolveProject(ctx, args.project)
    const languages = args.languages?.map(code => resolveLanguage(project, code)) ?? project.languages
    const namespaceId = args.namespace === undefined ? undefined : resolveNamespaceId(project, args.namespace)

    const keys = await runQuery(tx =>
      tx.run(
        queries.translationKeyQueries.listKeys.fn({
          args: {
            projectId: project.id,
            namespace: namespaceId === undefined ? undefined : (namespaceId ?? 'default'),
            search: args.query,
            languageIds: languages.map(language => language.id),
            limit: args.limit,
            start: decodeCursor(args.cursor),
            dir: 'forward',
          },
          ctx,
        })
      )
    )
    return {keys: keys.map(key => presentKey(project, key)), next_cursor: nextCursor(keys, args.limit)}
  },
})

export const getKeys = defineTool({
  name: 'get_keys',
  title: 'Get keys',
  description:
    'Looks up keys by exact name, with their translations and `unverified` languages (translated but not yet reviewed by a person). Reports which ones don’t exist yet.',
  scope: 'localy:read',
  annotations: readOnly,
  input: z.object({
    project: ProjectSlug,
    keys: z
      .array(z.object({key: KeyName, namespace: NamespaceName}))
      .min(1)
      .max(100),
  }),
  async run(args, ctx) {
    const project = await resolveProject(ctx, args.project)
    const lookup = await findKeys(project, args.keys)

    const found = []
    const missing = []
    for (const reference of args.keys) {
      const key = lookup.find(reference)
      if (key) found.push(presentKey(project, key))
      else missing.push({key: reference.key, namespace: reference.namespace ?? null})
    }
    return {keys: found, missing}
  },
})

export const listMissing = defineTool({
  name: 'list_missing_translations',
  title: 'List missing translations',
  description:
    'Keys that have no translation in a language yet, each with its base-language text and description, ready to translate with set_translations.',
  scope: 'localy:read',
  annotations: readOnly,
  input: z.object({
    project: ProjectSlug,
    language: z.string().describe('Language code to find missing translations for.'),
    namespace: z
      .string()
      .nullish()
      .describe('Only keys in this namespace; null for the default namespace; omit for all namespaces.'),
    limit: z.number().int().min(1).max(100).default(50),
    cursor: Cursor,
  }),
  async run(args, ctx) {
    const project = await resolveProject(ctx, args.project)
    const language = resolveLanguage(project, args.language)
    const baseLanguage = project.languages.find(candidate => candidate.isBase) ?? language

    const keys = await listMissingTranslations({
      projectId: project.id,
      languageId: language.id,
      baseLanguageId: baseLanguage.id,
      namespaceId: args.namespace === undefined ? undefined : resolveNamespaceId(project, args.namespace),
      after: decodeCursor(args.cursor),
      limit: args.limit,
    })
    return {
      language: language.code,
      base_language: baseLanguage.code,
      keys: keys.map(key => ({
        key: key.name,
        namespace: key.namespace,
        description: key.description,
        base_text: key.baseText,
      })),
      next_cursor: nextCursor(keys, args.limit),
    }
  },
})

export const exportTranslations = defineTool({
  name: 'export_translations',
  title: 'Export translations',
  description:
    'The translation files as published to the CDN: one flat `{key: value}` file per language and namespace (`en.json`, `common/en.json`). Untranslated keys are left out.',
  scope: 'localy:read',
  annotations: readOnly,
  input: z.object({
    project: ProjectSlug,
    language: z.string().optional().describe('Only this language code.'),
    namespace: z.string().nullish().describe('Only this namespace; null for the default namespace.'),
  }),
  async run(args, ctx) {
    const project = await resolveProject(ctx, args.project)
    const files = await Publishing.buildProjectFiles(project.id, {
      preset: 'tolgee',
      languageCode: args.language === undefined ? undefined : resolveLanguage(project, args.language).code,
      namespaceName: args.namespace === undefined ? undefined : args.namespace,
    })
    return {files: [...files].map(([path, content]) => ({path, translations: JSON.parse(content) as unknown}))}
  },
})

/** Same rule as the app: workspace admins act as maintainers in every project. */
function roleIn(ctx: UserAuthContext, project: ProjectWithRelations) {
  if (isOrganizationAdmin(ctx)) return 'maintainer'
  return project.members[0]?.role ?? null
}

/** Same rule as `assertCanTranslate`: maintainers translate everything, translators their assigned languages. */
function translatableLanguages(project: ProjectWithRelations, role: string | null) {
  if (role === 'maintainer') return project.languages.map(language => language.code)
  if (role !== 'translator') return []
  return (project.members[0]?.assignedLanguages ?? []).map(language => language.code)
}

type ProjectForProgress = Pick<ProjectWithRelations, 'id' | 'keyCount' | 'languages'>

/** The same numbers as the app's project progress bar, for every project the user can see. */
async function loadProgress(ctx: UserAuthContext) {
  const [translated, verified] = await runQuery(async tx => [
    await tx.run(queries.translationQueries.countTranslatedByProject.fn({args: undefined, ctx})),
    await tx.run(queries.translationQueries.countVerifiedByProject.fn({args: undefined, ctx})),
  ])
  const translatedByProject = new Map(translated.map(row => [row.projectId, row.count]))
  const verifiedByProject = new Map(verified.map(row => [row.projectId, row.count]))

  return (project: ProjectForProgress) => {
    const progress = translationProgress({
      keyCount: project.keyCount,
      languages: project.languages,
      translatedCount: translatedByProject.get(project.id) ?? 0,
      verifiedCount: verifiedByProject.get(project.id) ?? 0,
    })
    return {
      translated_percent: progress?.translatedPercent ?? null,
      verified_percent: progress?.verifiedPercent ?? null,
    }
  }
}

export const readTools = [
  listWorkspaces,
  listProjects,
  getProject,
  searchKeys,
  getKeys,
  listMissing,
  exportTranslations,
]
