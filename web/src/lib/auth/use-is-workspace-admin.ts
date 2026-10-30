import {useRouteContext} from '@tanstack/react-router'

export function useIsWorkspaceAdmin() {
  const {session} = useRouteContext({from: '/$workspace'})
  return session.organization.role === 'owner' || session.organization.role === 'admin'
}
