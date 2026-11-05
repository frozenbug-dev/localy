import {and, eq} from 'drizzle-orm'

import {db} from '../../db/client'
import {member, organization, user} from '../../db/tables/auth'
import {hasProjectRole, type ProjectRole} from '../../db/tables/project-roles'
import {project, projectMember, projectMemberLanguage} from '../../db/tables/projects'
import {toUserAuthContext} from '../../lib/user-auth-context'
import type {UserAuthContext} from '../../zero/schema'
import {isOrganizationAdmin} from '../../zero/util/project-access'

/** What a user may do in one project, by the same rules as the Zero mutators' `assertProjectRole`. */
export interface ProjectAccess {
  project: {id: string; organizationId: string; name: string; slug: string}
  /** The context to run Zero mutators with, so they enforce the same checks again. */
  authContext: UserAuthContext
  role: ProjectRole
  /** Every language for maintainers; the assigned ones for translators; none for viewers. */
  translatableLanguageIds: 'all' | readonly string[]
}

/** Null when the user can't access the project: not in its workspace, or neither a member nor a workspace admin. */
export async function resolveProjectAccess({
  userId,
  projectId,
}: {
  userId: string
  projectId: string
}): Promise<ProjectAccess | null> {
  const workspaceAccess = await findWorkspaceAccess({userId, projectId})
  if (!workspaceAccess) return null
  const {authContext, ...rest} = workspaceAccess

  // Workspace admins manage every project in the workspace without being a member.
  if (isOrganizationAdmin(authContext)) {
    return {...rest, authContext, role: 'maintainer', translatableLanguageIds: 'all'}
  }

  const [membership] = await db
    .select({id: projectMember.id, role: projectMember.role})
    .from(projectMember)
    .where(and(eq(projectMember.projectId, projectId), eq(projectMember.userId, userId)))
  if (!membership) return null

  return {
    ...rest,
    authContext,
    role: membership.role,
    translatableLanguageIds: await findTranslatableLanguageIds(membership),
  }
}

async function findWorkspaceAccess({userId, projectId}: {userId: string; projectId: string}) {
  const [row] = await db
    .select({
      project: {id: project.id, organizationId: project.organizationId, name: project.name, slug: project.slug},
      user: {id: user.id, email: user.email, name: user.name, username: user.username},
      workspace: {slug: organization.slug, role: member.role},
    })
    .from(project)
    .innerJoin(organization, eq(organization.id, project.organizationId))
    .innerJoin(member, and(eq(member.organizationId, project.organizationId), eq(member.userId, userId)))
    .innerJoin(user, eq(user.id, member.userId))
    .where(eq(project.id, projectId))
  if (!row) return null

  const authContext = toUserAuthContext({
    user: row.user,
    organization: {id: row.project.organizationId, slug: row.workspace.slug},
    role: row.workspace.role,
  })
  return {project: row.project, authContext}
}

async function findTranslatableLanguageIds(membership: {id: string; role: ProjectRole}) {
  if (hasProjectRole(membership.role, 'maintainer')) return 'all'
  if (membership.role !== 'translator') return []

  const assignments = await db
    .select({languageId: projectMemberLanguage.languageId})
    .from(projectMemberLanguage)
    .where(eq(projectMemberLanguage.projectMemberId, membership.id))
  return assignments.map(assignment => assignment.languageId)
}
