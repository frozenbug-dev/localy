import {projectRoles, type ProjectRole} from 'server/zero/schema'

export const projectRoleLabels: Record<ProjectRole, string> = {
  viewer: 'Viewer',
  translator: 'Translator',
  maintainer: 'Maintainer',
}

export const projectRoleOptions = projectRoles.map(role => ({id: role, label: projectRoleLabels[role]}))
