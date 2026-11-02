/** Workspace (better-auth organization) roles, from most to least privileged. */
export const workspaceRoles = ['owner', 'admin', 'member'] as const
export type WorkspaceRole = (typeof workspaceRoles)[number]
