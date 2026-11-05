import type {Row} from '@rocicorp/zero'

import {queries} from '../../zero/queries'
import type {ProjectWithRelations, UserAuthContext} from '../../zero/schema'
import {zql} from '../../zero/schema'
import {runQuery} from '../zero/zero-access'
import {listForHint, McpToolError} from './errors'

// Tools take the names people and agents use (project slug, language code, namespace name, key
// name) and resolve them to ids here, with errors that say what exists instead.

/** A project the user can see, with its languages, namespaces and the user's own membership. */
export async function resolveProject(ctx: UserAuthContext, slug: string) {
  const project = await runQuery(tx => tx.run(queries.projectQueries.getProject.fn({args: {slug}, ctx})))
  if (project) return project as ProjectWithRelations

  const visible = await runQuery(tx => tx.run(queries.projectQueries.listProjects.fn({args: undefined, ctx})))
  throw new McpToolError(
    `Project "${slug}" not found in workspace "${ctx.organization.slug}". Projects: ${listForHint(visible.map(p => p.slug))}.`
  )
}

export function resolveLanguage(project: ProjectWithRelations, code: string) {
  const language = project.languages.find(candidate => candidate.code.toLowerCase() === code.toLowerCase())
  if (language) return language
  throw new McpToolError(
    `Language "${code}" isn't in project "${project.slug}". Languages: ${listForHint(project.languages.map(l => l.code))}.`
  )
}

/** The namespace id, or null for the default namespace (when `name` is omitted or null). */
export function resolveNamespaceId(project: ProjectWithRelations, name: string | null | undefined) {
  if (!name) return null
  const found = project.namespaces.find(candidate => candidate.name === name)
  if (found) return found.id
  throw new McpToolError(
    `Namespace "${name}" isn't in project "${project.slug}". Namespaces: ${listForHint(project.namespaces.map(n => n.name))}. Omit it for the default namespace, or create it with create_namespace.`
  )
}

export function namespaceNameOf(project: ProjectWithRelations, namespaceId: string | null) {
  return project.namespaces.find(candidate => candidate.id === namespaceId)?.name ?? null
}

/** Identifies a key the way people do: its name, plus its namespace unless it's in the default one. */
export interface KeyReference {
  key: string
  namespace?: string | null
}

/** Loads the referenced keys (with their translations) in one query; missing keys are left out. */
export async function findKeys(project: ProjectWithRelations, references: KeyReference[]) {
  const names = [...new Set(references.map(reference => reference.key))]
  if (names.length === 0) return createKeyLookup(project, [])

  const keys = await runQuery(tx => tx.run(keysNamed(project.id, names)))
  return createKeyLookup(project, keys)
}

function keysNamed(projectId: string, names: string[]) {
  return zql.translationKey.where('projectId', projectId).where('name', 'IN', names).related('translations')
}

type FoundKey = Row<ReturnType<typeof keysNamed>>

function createKeyLookup(project: ProjectWithRelations, keys: readonly FoundKey[]) {
  function find(reference: KeyReference) {
    const namespaceId = resolveNamespaceId(project, reference.namespace)
    return keys.find(key => key.name === reference.key && key.namespaceId === namespaceId)
  }

  /** Like `find`, but throws an error the agent can act on when the key doesn't exist. */
  function get(reference: KeyReference) {
    const key = find(reference)
    if (key) return key
    const where = reference.namespace ? ` in namespace "${reference.namespace}"` : ' in the default namespace'
    throw new McpToolError(`Key "${reference.key}"${where} not found. Use search_keys to find keys.`)
  }

  return {find, get}
}
