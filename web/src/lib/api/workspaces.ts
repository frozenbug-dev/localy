import {useQuery} from '@tanstack/react-query'

import {queries} from '#/lib/api/keys'
import {authClient} from '#/lib/auth/client'

export function useWorkspaces() {
  const {data: workspaces, ...query} = useQuery({
    ...queries.workspaces.all,
    async queryFn() {
      const {data, error} = await authClient.organization.list()
      if (error) throw error
      return data
    },
  })

  return {
    workspaces,
    ...query,
  }
}

export function useMyInvitations() {
  const {data: invitations, ...query} = useQuery({
    ...queries.invitations.all,
    async queryFn() {
      const {data, error} = await authClient.organization.listUserInvitations()
      if (error) throw error
      return data
    },
  })

  return {
    invitations,
    ...query,
  }
}

export function useOrganizationInvitations() {
  const {data: invitations, ...query} = useQuery({
    ...queries.invitations.all,
    async queryFn() {
      const {data, error} = await authClient.organization.listInvitations()
      if (error) throw error
      return data
    },
  })

  return {
    invitations: invitations?.filter(invitation => invitation.status === 'pending'),
    ...query,
  }
}
