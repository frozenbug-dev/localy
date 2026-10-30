import {useRouteContext} from '@tanstack/react-router'
import {createContext, useContext, type PropsWithChildren} from 'react'
import {hasProjectRole, type ProjectRole, type ProjectWithRelations} from 'server/zero/schema'

import {useIsWorkspaceAdmin} from '#/lib/auth/use-is-workspace-admin'

interface CurrentProject {
  project: ProjectWithRelations
  role: ProjectRole | undefined
  can: (required: ProjectRole) => boolean
}

const CurrentProjectContext = createContext<CurrentProject | null>(null)

export function CurrentProjectProvider({project, children}: PropsWithChildren<{project: ProjectWithRelations}>) {
  const role = useProjectRole(project)
  const value: CurrentProject = {project, role, can: required => hasProjectRole(role, required)}

  return <CurrentProjectContext.Provider value={value}>{children}</CurrentProjectContext.Provider>
}

export function useCurrentProject() {
  const currentProject = useContext(CurrentProjectContext)
  if (!currentProject) throw new Error('useCurrentProject must be used inside a CurrentProjectProvider')
  return currentProject
}

/** Workspace admins manage every project; everyone else gets the role from their project membership. */
function useProjectRole(project: ProjectWithRelations): ProjectRole | undefined {
  const {session} = useRouteContext({from: '/$workspace'})
  const isWorkspaceAdmin = useIsWorkspaceAdmin()
  if (isWorkspaceAdmin) return 'maintainer'

  return project.members.find(member => member.userId === session.user.id)?.role
}
