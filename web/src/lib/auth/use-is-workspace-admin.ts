import {useRouteContext} from '@tanstack/react-router'
import type {WorkspaceRole} from 'server/zero/schema'

export function isWorkspaceAdmin(role: WorkspaceRole) {
  return role === 'owner' || role === 'admin'
}

export function useIsWorkspaceAdmin() {
  const {session} = useRouteContext({from: '/$workspace'})
  return isWorkspaceAdmin(session.organization.role)
}
