import {useMutation, useQuery} from '@tanstack/react-query'

import {toApiError} from '#/lib/api/api-error'
import {queries} from '#/lib/api/keys'
import {authClient} from '#/lib/auth/client'

/** Name, icon and links of the app (e.g. an MCP client) asking for access. */
export function useOAuthClient(clientId: string) {
  const {data: client, ...query} = useQuery({
    ...queries.oauth.client(clientId),
    async queryFn() {
      const {data, error} = await authClient.oauth2.publicClient({query: {client_id: clientId}})
      if (error) throw toApiError(error)
      return data
    },
    retry: false,
  })

  return {client, ...query}
}

/** Answers the consent screen; better-auth replies with where the authorization continues. */
export function useOAuthConsent() {
  const {
    mutate: answer,
    mutateAsync: answerAsync,
    ...mutation
  } = useMutation({
    async mutationFn(accept: boolean) {
      const {data, error} = await authClient.oauth2.consent({accept})
      if (error) throw toApiError(error)
      return data
    },
    onSuccess(data) {
      if (data?.url) window.location.href = data.url
    },
    retry: false,
  })

  return {answer, answerAsync, ...mutation}
}
