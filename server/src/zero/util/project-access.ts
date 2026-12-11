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

  const membership = await findMembership({tx, ctx, projectId})
  if (membership === 'workspace-admin') return
  if (!hasProjectRole(membership.role, required)) throw new ZeroForbidden()
}

interface TranslateCheck {
  tx: Transaction
  ctx: UserAuthContext
  projectId: string
  languageId: string
}

/** Maintainers translate every language; translators only the languages assigned to them. */
export async function assertCanTranslate({tx, ctx, projectId, languageId}: TranslateCheck) {
  if (tx.location !== 'server') return

  const membership = await findMembership({tx, ctx, projectId})
  if (membership === 'workspace-admin' || hasProjectRole(membership.role, 'maintainer')) return
  if (membership.role !== 'translator') throw new ZeroForbidden()

  const assignment = await tx.run(
    zql.projectMemberLanguage.where('projectMemberId', membership.id).where('languageId', languageId).one()
  )
  if (!assignment) throw new ZeroForbidden()
}

/**
 * The user's project role, or `workspace-admin`. Unlike the assertions it also runs on the client, so optimistic
 * results match the server's; there it's `undefined` while the membership hasn't synced.
 */
export async function findProjectRole({tx, ctx, projectId}: Omit<ProjectRoleCheck, 'required'>) {
  if (isOrganizationAdmin(ctx)) return 'workspace-admin'

  const membership = await tx.run(zql.projectMember.where('projectId', projectId).where('userId', ctx.user.id).one())
  return membership?.role
}

/** The user's membership of a workspace project; workspace admins have full access without one. */
async function findMembership({tx, ctx, projectId}: Omit<ProjectRoleCheck, 'required'>) {
  const project = await tx.run(zql.project.where('id', projectId).one())
  if (!project || project.organizationId !== ctx.organization.id) throw new ZeroForbidden()
  if (isOrganizationAdmin(ctx)) return 'workspace-admin'

  const membership = await tx.run(zql.projectMember.where('projectId', projectId).where('userId', ctx.user.id).one())
  if (!membership) throw new ZeroForbidden()
  return membership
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
