import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query'
import {useRouteContext} from '@tanstack/react-router'

import {uploadProfilePicture} from '#/lib/api-sdk'
import {queries} from '#/lib/api/keys'
import {authClient} from '#/lib/auth/client'

export function useProfile() {
  const {data: user, ...query} = useQuery({
    ...queries.profile.me,
    async queryFn() {
      const {data: session} = await authClient.getSession()
      if (!session) throw new Error('Not authenticated')
      return session.user
    },
    retry: false,
  })

  return {
    user,
    ...query,
  }
}

export function useUploadProfilePicture() {
  const queryClient = useQueryClient()

  const {
    mutate: upload,
    mutateAsync: uploadAsync,
    ...mutation
  } = useMutation({
    async mutationFn(file: File) {
      const {data} = await uploadProfilePicture({body: {file}, throwOnError: true})
      return data
    },
    async onSuccess() {
      await queryClient.invalidateQueries({queryKey: queries.profile.me.queryKey})
    },
    retry: false,
  })

  return {
    upload,
    uploadAsync,
    ...mutation,
  }
}

export interface UpdateProfileArgs {
  name: string
  username?: string
  displayUsername?: string
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  const {auth} = useRouteContext({from: '__root__'})

  const {
    mutate: updateProfile,
    mutateAsync: updateProfileAsync,
    ...mutation
  } = useMutation({
    async mutationFn(args: UpdateProfileArgs) {
      const {error} = await authClient.updateUser(args)
      if (error) throw error
    },
    async onSuccess() {
      await queryClient.invalidateQueries({queryKey: queries.profile.me.queryKey})
      auth.send({type: 'REFRESH'})
    },
    retry: false,
  })

  return {
    updateProfile,
    updateProfileAsync,
    ...mutation,
  }
}
