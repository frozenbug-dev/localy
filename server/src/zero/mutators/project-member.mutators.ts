import {defineMutator, type Transaction} from '@rocicorp/zero'
import * as z from 'zod'

import {projectRoles} from '../../db/tables/project-roles'
import {zql} from '../schema.gen'
import {assertIsUser} from '../util/assertions'
import {ZeroError} from '../util/errors'
import {assertProjectRole} from '../util/project-access'
import {orNotFound} from '../util/rows'

const ProjectRole = z.enum(projectRoles)

const MemberAddSchema = z.object({id: z.uuid(), projectId: z.uuid(), userId: z.uuid(), role: ProjectRole})
const MemberChangeRoleSchema = z.object({id: z.uuid(), role: ProjectRole})

export const projectMembers = {
  add: defineMutator(MemberAddSchema, async ({ctx, tx, args}) => {
    assertIsUser(ctx)
    await assertProjectRole({tx, ctx, projectId: args.projectId, required: 'maintainer'})
    await assertIsWorkspaceMember(tx, {organizationId: ctx.organization.id, userId: args.userId})
    await tx.mutate.projectMember.insert({...args, organizationId: ctx.organization.id})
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
