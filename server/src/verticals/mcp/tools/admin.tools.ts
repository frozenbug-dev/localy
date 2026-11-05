import slugify from '@sindresorhus/slugify'
import * as z from 'zod'

import {isLanguageCode, languageFieldsFor} from '../../../db/tables/locales'
import {zql} from '../../../zero/schema'
import {Publishing} from '../../publishing'
import {runMutation, runQuery} from '../../zero/zero-access'
import {defineTool} from '../define-tool'
import {McpToolError} from '../errors'
import {resolveProject} from '../resolve'
import {ProjectSlug} from './read.tools'

const LanguageCode = z.string().describe('BCP-47 code, e.g. `de`, `en-GB` or `pt-BR`; the name is derived from it.')

export const addLanguage = defineTool({
  name: 'add_language',
  title: 'Add language',
  description: 'Adds a language to a project. Maintainers only.',
  scope: 'localy:write',
  annotations: {openWorldHint: false},
  input: z.object({project: ProjectSlug, code: LanguageCode}),
  async run(args, ctx) {
    const project = await resolveProject(ctx, args.project)
    const language = languageFieldsOrError(args.code)
    if (project.languages.some(existing => existing.code === language.code)) {
      throw new McpToolError(`Language "${language.code}" is already in the project.`)
    }

    await runMutation(ctx, {
      mutator: mutators => mutators.languages.create,
      args: {
        id: crypto.randomUUID(),
        projectId: project.id,
        ...language,
      },
    })
    return language
  },
})

export const publishProject = defineTool({
  name: 'publish_project',
  title: 'Publish project',
  description:
    "Publishes the project's translation files to its enabled publish targets (CDNs) now, instead of waiting for the automatic publish after changes. Maintainers only.",
  scope: 'localy:write',
  annotations: {idempotentHint: true, openWorldHint: true},
  input: z.object({project: ProjectSlug}),
  async run(args, ctx) {
    const project = await resolveProject(ctx, args.project)
    await Publishing.publishProject(ctx, project.id)
    return {scheduled: true}
  },
})

export const createProject = defineTool({
  name: 'create_project',
  title: 'Create project',
  description: 'Creates a project with its base language; you become its maintainer. Workspace admins only.',
  scope: 'localy:write',
  annotations: {openWorldHint: false},
  input: z.object({
    name: z.string().min(1).max(120),
    slug: z.string().optional().describe('URL slug; derived from the name when omitted.'),
    base_language: LanguageCode,
  }),
  async run(args, ctx) {
    const slug = args.slug ?? slugify(args.name)
    const baseLanguage = languageFieldsOrError(args.base_language)
    const taken = await runQuery(tx =>
      tx.run(zql.project.where('organizationId', ctx.organization.id).where('slug', slug).one())
    )
    if (taken) throw new McpToolError(`A project with the slug "${slug}" already exists. Pass another \`slug\`.`)

    await runMutation(ctx, {
      mutator: mutators => mutators.projects.create,
      args: {
        id: crypto.randomUUID(),
        name: args.name,
        slug,
        creatorProjectMemberId: crypto.randomUUID(),
        baseLanguage: {id: crypto.randomUUID(), ...baseLanguage},
      },
    })
    return {project: slug, base_language: baseLanguage.code}
  },
})

function languageFieldsOrError(code: string) {
  if (!isLanguageCode(code)) throw new McpToolError(`"${code}" isn't a valid language code. Use one like de or en-GB.`)
  return languageFieldsFor(code)
}

export const adminTools = [addLanguage, publishProject, createProject]
