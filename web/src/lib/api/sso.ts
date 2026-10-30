import {skipToken, useMutation, useQuery, useQueryClient} from '@tanstack/react-query'

import {queries} from '#/lib/api/keys'
import {authClient} from '#/lib/auth/client'

export function useSsoProvider(providerId: string) {
  const {data: provider, ...query} = useQuery({
    ...queries.sso.provider(providerId),
    queryFn: providerId
      ? async () => {
          const {data, error} = await authClient.sso.getProvider({
            query: {providerId},
          })
          if (error) throw error
          return data
        }
      : skipToken,
    retry: false,
  })

  return {
    provider,
    ...query,
  }
}

export function useRegisterSsoProvider() {
  const queryClient = useQueryClient()

  const {
    mutate: registerProvider,
    mutateAsync: registerProviderAsync,
    ...mutation
  } = useMutation({
    async mutationFn(args: {
      providerId: string
      organizationId: string
      issuer: string
      domain: string
      oidcConfig: {clientId: string; clientSecret: string}
    }) {
      const {error} = await authClient.sso.register({
        ...args,
        oidcConfig: {
          ...args.oidcConfig,
          scopes: ['openid', 'email', 'profile'],
        },
      })
      if (error) throw error
    },
    async onSuccess(_data, args) {
      await queryClient.invalidateQueries({queryKey: queries.sso.provider(args.providerId).queryKey})
    },
    retry: false,
  })

  return {
    registerProvider,
    registerProviderAsync,
    ...mutation,
  }
}

export function useRequestDomainVerification() {
  const {
    mutate: requestVerificationToken,
    mutateAsync: requestVerificationTokenAsync,
    ...mutation
  } = useMutation({
    async mutationFn(providerId: string) {
      const {data, error} = await authClient.sso.requestDomainVerification({providerId})
      if (error) throw error
      return data
    },
    retry: false,
  })

  return {
    requestVerificationToken,
    requestVerificationTokenAsync,
    ...mutation,
  }
}

export function useDeleteSsoProvider() {
  const queryClient = useQueryClient()

  const {
    mutate: deleteProvider,
    mutateAsync: deleteProviderAsync,
    ...mutation
  } = useMutation({
    async mutationFn(providerId: string) {
      const {error} = await authClient.sso.deleteProvider({providerId})
      if (error) throw error
    },
    async onSuccess(_data, providerId) {
      await queryClient.invalidateQueries({queryKey: queries.sso.provider(providerId).queryKey})
    },
    retry: false,
  })

  return {
    deleteProvider,
    deleteProviderAsync,
    ...mutation,
  }
}

export function useVerifyDomain() {
  const queryClient = useQueryClient()

  const {
    mutate: verifyDomain,
    mutateAsync: verifyDomainAsync,
    ...mutation
  } = useMutation({
    async mutationFn(providerId: string) {
      const {error} = await authClient.sso.verifyDomain({providerId})
      if (error) throw error
    },
    async onSuccess(_data, providerId) {
      await queryClient.invalidateQueries({queryKey: queries.sso.provider(providerId).queryKey})
    },
    retry: false,
  })

  return {
    verifyDomain,
    verifyDomainAsync,
    ...mutation,
  }
}
