// Kept free of drizzle imports: Zero mutators and the web app import it, and both run in the browser.
export const projectRoles = ['viewer', 'translator', 'maintainer'] as const
export type ProjectRole = (typeof projectRoles)[number]

const projectRoleRank: Record<ProjectRole, number> = {viewer: 0, translator: 1, maintainer: 2}

export function hasProjectRole(actual: ProjectRole | undefined, required: ProjectRole) {
  if (!actual) return false
  return projectRoleRank[actual] >= projectRoleRank[required]
}

/** Every role that satisfies `required`, e.g. for `role IN (...)` filters. */
export function rolesAtLeast(required: ProjectRole) {
  return projectRoles.filter(role => hasProjectRole(role, required))
}
