import {defineMutator, type Transaction} from '@rocicorp/zero'
import * as z from 'zod'

import {projectRoles} from '../../db/tables/project-roles'
import {zql} from '../schema.gen'
import {assertIsUser} from '../util/assertions'
import {ZeroError} from '../util/errors'
import {assertProjectRole} from '../util/project-access'
import {orNotFound} from '../util/rows'

const ProjectRole = z.enum(projectRoles)

/** Languages a translator may edit; each assignment row gets a client-generated id. */
const LanguageAssignments = z
  .array(z.object({id: z.uuid(), languageId: z.uuid()}))
  .max(200)
  .default([])

const MemberAddSchema = z.object({
  id: z.uuid(),
  projectId: z.uuid(),
  userId: z.uuid(),
  role: ProjectRole,
  languageAssignments: LanguageAssignments,
})
const MemberChangeRoleSchema = z.object({id: z.uuid(), role: ProjectRole})
const MemberSetLanguagesSchema = z.object({id: z.uuid(), languageAssignments: LanguageAssignments})

export const projectMembers = {
  add: defineMutator(MemberAddSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    await assertProjectRole({tx, ctx, projectId: args.projectId, required: 'maintainer'})
    await assertIsWorkspaceMember(tx, {organizationId: ctx.organization.id, userId: args.userId})
    const {languageAssignments, ...member} = args
    const membership = {...member, organizationId: ctx.organization.id}
    await tx.mutate.projectMember.insert(membership)
    await assignLanguages(tx, {membership, languageAssignments})
  }),

  /** Replaces the languages a member may translate; rows for languages that stay assigned are kept. */
  setLanguages: defineMutator(MemberSetLanguagesSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const membership = orNotFound(await tx.run(zql.projectMember.where('id', args.id).one()), 'Project member')
    await assertProjectRole({tx, ctx, projectId: membership.projectId, required: 'maintainer'})

    const current = await tx.run(zql.projectMemberLanguage.where('projectMemberId', membership.id))
    const requestedLanguageIds = new Set(args.languageAssignments.map(assignment => assignment.languageId))
    const currentLanguageIds = new Set(current.map(assignment => assignment.languageId))

    for (const assignment of current) {
      if (!requestedLanguageIds.has(assignment.languageId))
        await tx.mutate.projectMemberLanguage.delete({id: assignment.id})
    }
    await assignLanguages(tx, {
      membership,
      languageAssignments: args.languageAssignments.filter(
        assignment => !currentLanguageIds.has(assignment.languageId)
      ),
    })
  }),

  changeRole: defineMutator(MemberChangeRoleSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const membership = orNotFound(await tx.run(zql.projectMember.where('id', args.id).one()), 'Project member')
    await assertProjectRole({tx, ctx, projectId: membership.projectId, required: 'maintainer'})
    if (membership.role === 'maintainer' && args.role !== 'maintainer') {
      await assertAnotherMaintainerExists(tx, membership)
    }
    await tx.mutate.projectMember.update({id: args.id, role: args.role, updatedAt: Date.now()})
  }),

  remove: defineMutator(z.object({id: z.uuid()}), async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    const membership = orNotFound(await tx.run(zql.projectMember.where('id', args.id).one()), 'Project member')
    await assertProjectRole({tx, ctx, projectId: membership.projectId, required: 'maintainer'})
    if (membership.role === 'maintainer') {
      await assertAnotherMaintainerExists(tx, membership)
    }
    await tx.mutate.projectMember.delete({id: args.id})
  }),
}

interface LanguageAssignment {
  id: string
  languageId: string
}

async function assignLanguages(
  tx: Transaction,
  {
    membership,
    languageAssignments,
  }: {
    membership: {id: string; projectId: string; organizationId: string}
    languageAssignments: LanguageAssignment[]
  }
) {
  await assertAssignableLanguages(tx, {
    projectId: membership.projectId,
    languageIds: languageAssignments.map(assignment => assignment.languageId),
  })

  for (const assignment of languageAssignments) {
    await tx.mutate.projectMemberLanguage.insert({
      id: assignment.id,
      organizationId: membership.organizationId,
      projectId: membership.projectId,
      projectMemberId: membership.id,
      languageId: assignment.languageId,
    })
  }
}

/** Translators can be assigned the project's languages except the base one, which is the source text. */
async function assertAssignableLanguages(
  tx: Transaction,
  {projectId, languageIds}: {projectId: string; languageIds: string[]}
) {
  if (tx.location !== 'server' || languageIds.length === 0) return
  const languages = await tx.run(
    zql.language.where('projectId', projectId).where('isBase', false).where('id', 'IN', languageIds)
  )
  if (languages.length !== new Set(languageIds).size)
    throw new ZeroError('Some languages are not part of this project, or are its base language.')
}

async function assertIsWorkspaceMember(
  tx: Transaction,
  {organizationId, userId}: {organizationId: string; userId: string}
) {
  if (tx.location !== 'server') return
  const member = await tx.run(zql.member.where('organizationId', organizationId).where('userId', userId).one())
  if (!member) throw new ZeroError('This user is not a member of the workspace.')
}

/** Guards against removing or demoting the given membership when it is the project's last maintainer. */
async function assertAnotherMaintainerExists(tx: Transaction, membership: {id: string; projectId: string}) {
  const otherMaintainers = await tx.run(
    zql.projectMember
      .where('projectId', membership.projectId)
      .where('role', 'maintainer')
      .where('id', '!=', membership.id)
      .limit(1)
  )
  if (otherMaintainers.length === 0) throw new ZeroError('A project needs at least one maintainer.')
}
