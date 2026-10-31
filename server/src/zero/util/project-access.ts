import type {Transaction} from '@rocicorp/zero'

import {hasProjectRole, rolesAtLeast, type ProjectRole} from '../../db/tables/project-roles'
import type {UserAuthContext} from '../schema'
import {zql} from '../schema.gen'
import {ZeroForbidden} from './errors'

export function isOrganizationAdmin(ctx: UserAuthContext) {
  return ctx.organization.role === 'owner' || ctx.organization.role === 'admin'
}

/**
 * Role checks read project and membership rows, which the client may not have synced,
 * so they are only enforced on the server. The UI hides actions the user can't take.
 */
interface ProjectRoleCheck {
  tx: Transaction
  ctx: UserAuthContext
  projectId: string
  required: ProjectRole
}

export async function assertProjectRole({tx, ctx, projectId, required}: ProjectRoleCheck) {
  if (tx.location !== 'server') return

  const project = await tx.run(zql.project.where('id', projectId).one())
  if (!project || project.organizationId !== ctx.organization.id) throw new ZeroForbidden()
  if (isOrganizationAdmin(ctx)) return

  const membership = await tx.run(zql.projectMember.where('projectId', projectId).where('userId', ctx.user.id).one())
  if (!membership || !hasProjectRole(membership.role, required)) throw new ZeroForbidden()
}

type ProjectQuery = typeof zql.project

/**
 * Restricts a project query to the workspace, and to projects where the user has at least the
 * `required` role, unless they are a workspace admin.
 */
export function visibleProjectFilter(ctx: UserAuthContext, required: ProjectRole = 'viewer') {
  return (projects: ProjectQuery) => {
    const inWorkspace = projects.where('organizationId', ctx.organization.id)
    if (isOrganizationAdmin(ctx)) return inWorkspace

    return inWorkspace.whereExists('members', member =>
      member.where('userId', ctx.user.id).where('role', 'IN', rolesAtLeast(required))
    )
  }
}

export function visibleProjects(ctx: UserAuthContext) {
  return visibleProjectFilter(ctx)(zql.project)
}
