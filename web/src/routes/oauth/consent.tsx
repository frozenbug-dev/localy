import {createFileRoute} from '@tanstack/react-router'
import * as z from 'zod'

import {OAuthConsent} from '#/components/features/oauth/oauth-consent'
import {requireAuth} from '#/lib/auth/guard'

export const Route = createFileRoute('/oauth/consent')({
  // Loose: the rest of the query is better-auth's signed authorization request, sent back on consent.
  validateSearch: z.looseObject({
    client_id: z.string(),
    scope: z.string().optional(),
  }),
  beforeLoad: ({context, location}) => requireAuth(context.auth, {require: 'session', redirectTo: location.href}),
  component: OAuthConsent,
})
