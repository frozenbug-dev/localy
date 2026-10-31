import {useRouteContext} from '@tanstack/react-router'
import {createContext, useContext, type PropsWithChildren} from 'react'
import {hasProjectRole, type ProjectRole, type ProjectWithRelations} from 'server/zero/schema'

import {useIsWorkspaceAdmin} from '#/lib/auth/use-is-workspace-admin'

interface CurrentProject {
  project: ProjectWithRelations
  role: ProjectRole | undefined
  can: (required: ProjectRole) => boolean
  /** Languages assigned to the current user; only meaningful for translators. */
  assignedLanguageIds: readonly string[]
  /** Same rule as the server's `assertCanTranslate`: maintainers edit every language, translators their assigned ones. */
  canTranslate: (languageId: string) => boolean
}

const CurrentProjectContext = createContext<CurrentProject | null>(null)

export function CurrentProjectProvider({project, children}: PropsWithChildren<{project: ProjectWithRelations}>) {
  const membership = useCurrentMembership(project)
  const isWorkspaceAdmin = useIsWorkspaceAdmin()
  // Workspace admins manage every project; everyone else gets the role from their project membership.
  const role = isWorkspaceAdmin ? 'maintainer' : membership?.role
  const assignedLanguageIds = membership?.assignedLanguages?.map(language => language.id) ?? []

  const value: CurrentProject = {
    project,
    role,
    can: required => hasProjectRole(role, required),
    assignedLanguageIds,
    canTranslate: languageId =>
      hasProjectRole(role, 'maintainer') || (role === 'translator' && assignedLanguageIds.includes(languageId)),
  }

  return <CurrentProjectContext.Provider value={value}>{children}</CurrentProjectContext.Provider>
}

export function useCurrentProject() {
  const currentProject = useContext(CurrentProjectContext)
  if (!currentProject) throw new Error('useCurrentProject must be used inside a CurrentProjectProvider')
  return currentProject
}

function useCurrentMembership(project: ProjectWithRelations) {
  const {session} = useRouteContext({from: '/$workspace'})
  return project.members.find(member => member.userId === session.user.id)
}
