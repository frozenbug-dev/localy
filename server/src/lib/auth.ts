import {apiKey} from '@better-auth/api-key'
import {cimd} from '@better-auth/cimd'
import {fetchClientMetadataResource} from '@better-auth/cimd/node'
import {mcp} from '@better-auth/mcp'
import {sso} from '@better-auth/sso'
import slugify from '@sindresorhus/slugify'
import {betterAuth} from 'better-auth'
import {drizzleAdapter} from 'better-auth/adapters/drizzle'
import {createAuthMiddleware, APIError} from 'better-auth/api'
import {
  admin,
  deviceAuthorization,
  openAPI,
  username,
  organization,
  emailOTP,
  multiSession,
  jwt,
} from 'better-auth/plugins'
import {and, eq} from 'drizzle-orm'

import {db} from '../db/client'
import * as schema from '../db/schema'
import {organization as organizationTable, user as userTable} from '../db/tables/auth'
import {projectMember} from '../db/tables/projects'
import {ENV} from '../env'
import {
  API_KEY_PREFIX,
  assertCanCreateProjectApiKey,
  assertProjectApiKeyBindingUnchanged,
} from '../verticals/api-keys/key-binding'
import {sendEmail} from './email-sender'
import {ChangeEmailTemplate} from './email-templates/change-email'
import {ConfirmEmailTemplate} from './email-templates/confirm-email'
import {DeleteAccountTemplate} from './email-templates/delete-account'
import {OrganizationInvitationTemplate} from './email-templates/organization-invitation'
import {MCP_RESOURCE, MCP_SCOPES} from './mcp-resource'
import {hash, verify} from './password'
import {
  assertPublicIdentityProvider,
  isEmailOnVerifiedDomain,
  isSsoRegistrationRequest,
  SSO_REGISTRATION_TRUSTED_ORIGIN,
} from './sso'

export const auth = betterAuth({
  appName: ENV.APP_NAME,
  baseURL: ENV.PUBLIC_URL,
  secret: ENV.AUTH.SECRET,

  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      ...schema,
    },
  }),

  // The JWT plugin's session-token endpoint isn't needed and would be confused with the OAuth token endpoint.
  disabledPaths: ['/token'],

  trustedOrigins: async request => {
    const origins = [ENV.PUBLIC_URL, ...ENV.ALLOWED_ORIGINS]

    if (isSsoRegistrationRequest(request)) {
      return [...origins, SSO_REGISTRATION_TRUSTED_ORIGIN]
    }

    return origins
  },

  plugins: [
    username({
      minUsernameLength: 3,
      maxUsernameLength: 64,
      usernameNormalization: username => slugify(username),
    }),
    admin(),
    emailOTP({
      overrideDefaultEmailVerification: true,
      sendVerificationOnSignUp: true,
      changeEmail: {
        enabled: true,
      },
      storeOTP: 'hashed',
      async sendVerificationOTP({email, otp, type}) {
        await sendEmail({
          to: email,
          subject:
            type === 'sign-in'
              ? 'Sign in to your account'
              : type === 'email-verification'
                ? 'Verify your email address'
                : 'Reset your password',
          template: ConfirmEmailTemplate({email, otp, type}),
        })
      },
    }),
    openAPI({
      disableDefaultReference: true,
    }),
    deviceAuthorization({
      schema: {},
    }),
    organization({
      teams: {
        enabled: true,
      },
      organizationHooks: {
        // Project memberships reference the user rather than the workspace member, so they would
        // otherwise outlive the removal and keep granting access to the workspace's projects.
        async afterRemoveMember({member}) {
          await db
            .delete(projectMember)
            .where(
              and(eq(projectMember.organizationId, member.organizationId), eq(projectMember.userId, member.userId))
            )
        },
      },
      async sendInvitationEmail({email, organization, inviter, invitation}) {
        await sendEmail({
          to: email,
          subject: `${inviter.user.name || inviter.user.email} invited you to join ${organization.name}`,
          template: OrganizationInvitationTemplate({
            email,
            organizationName: organization.name,
            inviterName: inviter.user.name || inviter.user.email,
            url: `${ENV.PUBLIC_URL}/start?invite=${invitation.id}`,
          }),
        })
      },
    }),
    sso({
      domainVerification: {
        enabled: true,
        tokenPrefix: `${ENV.APP_NAME}_token`,
      },
      // The plugin only marks emails verified when told to trust the IdP's `email_verified` claim, which many IdPs
      // leave out. Sign-ins on a verified domain are vouched for by the IdP, so they skip the confirmation email.
      // Every login, so users created before their workspace verified its domain are covered too.
      provisionUserOnEveryLogin: true,
      async provisionUser({user, provider}) {
        if (user.emailVerified || !isEmailOnVerifiedDomain(user.email, provider)) return
        await db.update(userTable).set({emailVerified: true}).where(eq(userTable.id, user.id))
      },
    }),
    multiSession(),
    // OAuth 2.1 authorization server for MCP clients (see verticals/mcp). The JWT plugin signs the
    // access tokens and serves the JWKS that `requireMcpAuth` verifies them against.
    jwt(),
    mcp({
      loginPage: '/auth',
      consentPage: '/oauth/consent',
      resource: MCP_RESOURCE,
      scopes: ['openid', 'profile', 'offline_access', ...MCP_SCOPES],
      // Client ID Metadata Documents are the MCP standard; registration is kept for clients that
      // still need it (Cursor, older Claude Code), which often omit their application type.
      allowDynamicClientRegistration: true,
      allowUnauthenticatedClientRegistration: true,
      clientRegistrationDefaultApplicationType: 'infer',
    }),
    cimd({fetchClientMetadataResource, metadataProfile: 'mcp-2026-07-28'}),
    // Project-bound keys for the Tolgee-compatible API (see verticals/api-keys). They don't create sessions,
    // so a key only works on the routes that verify it explicitly.
    apiKey({
      defaultPrefix: API_KEY_PREFIX,
      requireName: true,
      enableMetadata: true,
      // The in-context editor sends a burst of requests per dialog; the global rate limit still applies.
      rateLimit: {enabled: false},
    }),
  ],

  account: {
    encryptOAuthTokens: true,
  },

  user: {
    changeEmail: {
      enabled: true,
      sendChangeEmailConfirmation: async ({user, newEmail, url}) => {
        await sendEmail({
          to: newEmail,
          subject: 'Confirm your email change',
          template: ChangeEmailTemplate({
            userName: user.name || user.email,
            newEmail,
            url,
          }),
        })
      },
    },
    deleteUser: {
      enabled: true,
      sendDeleteAccountVerification: async ({user, url}) => {
        await sendEmail({
          to: user.email,
          subject: 'Confirm account deletion',
          template: DeleteAccountTemplate({
            userName: user.name || user.email,
            url,
          }),
        })
      },
    },
  },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 256,
    requireEmailVerification: true,
    password: {
      hash,
      verify,
    },
  },

  socialProviders: {
    google: {
      enabled: !!ENV.SOCIAL_PROVIDERS.GOOGLE.CLIENT_ID,
      clientId: ENV.SOCIAL_PROVIDERS.GOOGLE.CLIENT_ID!,
      clientSecret: ENV.SOCIAL_PROVIDERS.GOOGLE.CLIENT_SECRET!,
      accessType: 'offline',
      display: 'page',
      prompt: 'login',
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 31, // 31 days
    updateAge: 60 * 60 * 24, // 1 day (every 1 day the session expiration is updated)
  },

  advanced: {
    cookiePrefix: ENV.APP_NAME,
    ipAddress: {
      ipv6Subnet: 64, // Rate limit by /64 subnet instead of individual addresses
    },
    database: {
      generateId: false,
      joins: true,
    },
  },

  logger: {level: 'error'},

  rateLimit: {
    enabled: ENV.NODE_ENV === 'production',
    window: 60,
    max: 100,
    // TODO: we might want to use redis/valkey to store rate limit info
    // https://www.better-auth.com/docs/concepts/rate-limit#storage
  },

  hooks: {
    before: createAuthMiddleware(async ctx => {
      if (ctx.path === '/api-key/create') return assertCanCreateProjectApiKey(ctx)
      if (ctx.path === '/api-key/update') return assertProjectApiKeyBindingUnchanged(ctx)
      if (ctx.path !== '/sso/register') return

      const providerId = ctx.body?.providerId
      const organizationId = ctx.body?.organizationId

      if (!organizationId) {
        throw new APIError('BAD_REQUEST', {
          message: 'Organization ID is required when registering an SSO provider.',
        })
      }

      const [org] = await db
        .select({slug: organizationTable.slug})
        .from(organizationTable)
        .where(eq(organizationTable.id, organizationId as string))

      if (!org) {
        throw new APIError('BAD_REQUEST', {
          message: 'Organization not found.',
        })
      }

      if (providerId !== org.slug) {
        throw new APIError('BAD_REQUEST', {
          message: `Provider ID must match the workspace slug: ${org.slug}`,
        })
      }

      await assertPublicIdentityProvider(ctx.body ?? {})
    }),
  },
})
