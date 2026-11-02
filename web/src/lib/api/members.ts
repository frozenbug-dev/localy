import {useMutation, useQueryClient} from '@tanstack/react-query'
import type {WorkspaceRole} from 'server/zero/schema'
import {toast} from 'sonner'

import {importMembers} from '#/lib/api-sdk'
import {queries} from '#/lib/api/keys'
import {authClient} from '#/lib/auth/client'

export function useImportMembers() {
  const queryClient = useQueryClient()

  const {mutate: importFromFile, ...mutation} = useMutation({
    async mutationFn(file: File) {
      const {data} = await importMembers({body: {file}, throwOnError: true})
      return data
    },
    async onSuccess() {
      await queryClient.invalidateQueries({queryKey: queries.invitations.all.queryKey})
    },
    retry: false,
  })

  return {
    importFromFile,
    ...mutation,
  }
}

export function useResendInvitation() {
  const queryClient = useQueryClient()

  const {mutate: resendInvitation, ...mutation} = useMutation({
    async mutationFn({email, role, organizationId}: {email: string; role: WorkspaceRole; organizationId: string}) {
      const {data, error} = await authClient.organization.inviteMember({
        email,
        role,
        organizationId,
        resend: true,
      })
      if (error) throw error
      return data
    },
    onSuccess() {
      void queryClient.invalidateQueries({queryKey: queries.invitations.all.queryKey})
      toast.success('Invitation resent')
    },
    onError: error => toast.error(error.message ?? 'Failed to resend invitation'),
  })

  return {
    resendInvitation,
    ...mutation,
  }
}

export function useCancelInvitation() {
  const queryClient = useQueryClient()

  const {mutate: cancelInvitation, ...mutation} = useMutation({
    async mutationFn(invitationId: string) {
      const {data, error} = await authClient.organization.cancelInvitation({invitationId})
      if (error) throw error
      return data
    },
    onSuccess() {
      void queryClient.invalidateQueries({queryKey: queries.invitations.all.queryKey})
      toast.success('Invitation cancelled')
    },
    onError: error => toast.error(error.message ?? 'Failed to cancel invitation'),
  })

  return {
    cancelInvitation,
    ...mutation,
  }
}

export function useInviteMember() {
  const queryClient = useQueryClient()

  const {mutateAsync: inviteMember, ...mutation} = useMutation({
    async mutationFn({email, role}: {email: string; role: WorkspaceRole}) {
      const {data, error} = await authClient.organization.inviteMember({email, role})
      // Rethrown as an `Error` so the invite form can show it through `FormError`.
      if (error) throw new Error(error.message ?? 'Failed to send invitation')
      return data
    },
    onSuccess() {
      void queryClient.invalidateQueries({queryKey: queries.invitations.all.queryKey})
      toast.success('Invitation sent')
    },
  })

  return {
    inviteMember,
    ...mutation,
  }
}

export function useRemoveMember() {
  const {mutate: removeMember, ...mutation} = useMutation({
    async mutationFn(memberId: string) {
      const {data, error} = await authClient.organization.removeMember({memberIdOrEmail: memberId})
      if (error) throw error
      return data
    },
    onSuccess: () => toast.success('Member removed'),
    onError: error => toast.error(error.message ?? 'Failed to remove member'),
  })

  return {
    removeMember,
    ...mutation,
  }
}

export function useUpdateMemberRole() {
  const {mutate: updateMemberRole, ...mutation} = useMutation({
    async mutationFn({memberId, role}: {memberId: string; role: WorkspaceRole}) {
      const {data, error} = await authClient.organization.updateMemberRole({memberId, role})
      if (error) throw error
      return data
    },
    onSuccess: () => toast.success('Role updated'),
    onError: error => toast.error(error.message ?? 'Failed to update role'),
  })

  return {
    updateMemberRole,
    ...mutation,
  }
}

export async function copyInvitationLink(invitationId: string) {
  await navigator.clipboard.writeText(`${window.location.origin}/start?invite=${invitationId}`)
  toast.success('Invite link copied')
}
