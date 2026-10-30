import {useMutation, useQueryClient} from '@tanstack/react-query'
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
    async mutationFn({
      email,
      role,
      organizationId,
    }: {
      email: string
      role: 'owner' | 'admin' | 'member'
      organizationId: string
    }) {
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

export async function copyInvitationLink(invitationId: string) {
  await navigator.clipboard.writeText(`${window.location.origin}/start?invite=${invitationId}`)
  toast.success('Invite link copied')
}
