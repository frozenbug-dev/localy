import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query'

import {toApiError} from '#/lib/api/api-error'
import {queries} from '#/lib/api/keys'
import {authClient} from '#/lib/auth/client'

/** The signed-in user's API keys for one project, newest first. The server binds every key to a project. */
export function useProjectApiKeys(projectId: string) {
  const {data: apiKeys, ...query} = useQuery({
    ...queries.apiKeys.all,
    async queryFn() {
      const {data, error} = await authClient.apiKey.list({query: {sortBy: 'createdAt', sortDirection: 'desc'}})
      if (error) throw toApiError(error)
      return data.apiKeys
    },
    select: allApiKeys => allApiKeys.filter(apiKey => apiKey.metadata?.projectId === projectId),
  })

  return {apiKeys, ...query}
}

export type ProjectApiKey = NonNullable<ReturnType<typeof useProjectApiKeys>['apiKeys']>[number]

/** Resolves with the secret key, which can't be read again later. */
export function useCreateApiKey() {
  const queryClient = useQueryClient()

  const {
    mutate: createApiKey,
    mutateAsync: createApiKeyAsync,
    ...mutation
  } = useMutation({
    async mutationFn({projectId, name}: {projectId: string; name: string}) {
      const {data, error} = await authClient.apiKey.create({name, metadata: {projectId}})
      if (error) throw toApiError(error)
      return data.key
    },
    async onSuccess() {
      await queryClient.invalidateQueries({queryKey: queries.apiKeys.all.queryKey})
    },
    retry: false,
  })

  return {createApiKey, createApiKeyAsync, ...mutation}
}

export function useRevokeApiKey() {
  const queryClient = useQueryClient()

  const {
    mutate: revokeApiKey,
    mutateAsync: revokeApiKeyAsync,
    ...mutation
  } = useMutation({
    async mutationFn(keyId: string) {
      const {error} = await authClient.apiKey.delete({keyId})
      if (error) throw toApiError(error)
    },
    async onSettled() {
      await queryClient.invalidateQueries({queryKey: queries.apiKeys.all.queryKey})
    },
    retry: false,
  })

  return {revokeApiKey, revokeApiKeyAsync, ...mutation}
}
