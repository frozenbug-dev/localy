import {defineMutator} from '@rocicorp/zero'
import * as z from 'zod'

import {projectColors} from '../../db/tables/project-appearance'
import {zql} from '../schema.gen'
import {assertIsOrganizationAdmin, assertIsUser} from '../util/assertions'
import {assertProjectRole} from '../util/project-access'
import {LanguageCode, LanguageName} from './language.mutators'

export const ProjectSlug = z
  .string()
  .min(1)
  .max(64)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and dashes.')

const ProjectCreateSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1).max(120),
  slug: ProjectSlug,
  description: z.string().trim().max(500).nullish(),
  creatorProjectMemberId: z.uuid(),
  baseLanguage: z.object({id: z.uuid(), code: LanguageCode, name: LanguageName}),
})

const ProjectUpdateSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1).max(120).optional(),
  slug: ProjectSlug.optional(),
  description: z.string().trim().max(500).nullish(),
  color: z.enum(projectColors).optional(),
  /** Logos are uploaded through the API; the mutator can only remove one. */
  logo: z.null().optional(),
})

export const projects = {
  create: defineMutator(ProjectCreateSchema, async ({ctx, tx, args}) => {
    assertIsOrganizationAdmin(ctx)
    const organizationId = ctx.organization.id
    const creator = await tx.run(zql.member.where('organizationId', organizationId).where('userId', ctx.user.id).one())

    await tx.mutate.project.insert({
      id: args.id,
      organizationId,
      name: args.name,
      slug: args.slug,
      description: args.description ?? null,
      // The client may not have the member row synced yet; the server run fills it in.
      ownerMemberId: creator?.id ?? null,
    })
    await tx.mutate.projectMember.insert({
      id: args.creatorProjectMemberId,
      organizationId,
      projectId: args.id,
      userId: ctx.user.id,
      role: 'maintainer',
    })
    await tx.mutate.language.insert({
      id: args.baseLanguage.id,
      organizationId,
      projectId: args.id,
      code: args.baseLanguage.code,
      name: args.baseLanguage.name,
      isBase: true,
    })
  }),

  update: defineMutator(ProjectUpdateSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    await assertProjectRole({tx, ctx, projectId: args.id, required: 'maintainer'})
    await tx.mutate.project.update({...args, updatedAt: Date.now()})
  }),

  delete: defineMutator(z.object({id: z.uuid()}), async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    await assertProjectRole({tx, ctx, projectId: args.id, required: 'maintainer'})
    await tx.mutate.project.delete({id: args.id})
  }),
}
