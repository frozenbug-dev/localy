import {workspaceRoles, type WorkspaceRole} from 'server/zero/schema'

export const workspaceRoleLabels: Record<WorkspaceRole, string> = {
  owner: 'Owner',
  admin: 'Admin',
  member: 'Member',
}

/** Roles the current user may hand out: only owners can make others owners. */
export function getAssignableWorkspaceRoles(currentRole: WorkspaceRole): WorkspaceRole[] {
  if (currentRole === 'owner') return [...workspaceRoles]
  if (currentRole === 'admin') return workspaceRoles.filter(role => role !== 'owner')
  return []
}

/** Whether the current user may change or remove someone holding `targetRole`; admins can't touch owners. */
export function canManageWorkspaceRole(currentRole: WorkspaceRole, targetRole: WorkspaceRole) {
  return getAssignableWorkspaceRoles(currentRole).includes(targetRole)
}

export function toWorkspaceRoleOptions(roles: WorkspaceRole[]) {
  return roles.map(role => ({id: role, label: workspaceRoleLabels[role]}))
}
