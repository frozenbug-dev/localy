import {ssoClient} from '@better-auth/sso/client'
import {
  inferAdditionalFields,
  adminClient,
  organizationClient,
  usernameClient,
  emailOTPClient,
  multiSessionClient,
} from 'better-auth/client/plugins'
import {createAuthClient} from 'better-auth/react'
import type {auth} from 'server/auth'

export const authClient = createAuthClient({
  baseURL: location.origin,
  fetchOptions: {
    credentials: 'include',
  },
  plugins: [
    inferAdditionalFields<typeof auth>(),
    adminClient(),
    organizationClient(),
    usernameClient(),
    emailOTPClient(),
    multiSessionClient(),
    ssoClient({domainVerification: {enabled: true}}),
  ],
})
