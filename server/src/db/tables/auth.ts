import {relations} from 'drizzle-orm'
import {pgTable, text, timestamp, boolean, integer, index, uniqueIndex, uuid} from 'drizzle-orm/pg-core'

import {oauthAccessToken, oauthClient, oauthConsent, oauthRefreshToken} from './oauth'
import {timestamps, uuidv7} from './util'
import type {WorkspaceRole} from './workspace-roles'

export const user = pgTable('user', {
  id: uuidv7('id').primaryKey(),

  name: text('name').notNull(),
  username: text('username').unique(),
  displayUsername: text('display_username'),

  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').default(false).notNull(),

  role: text('role'),
  banned: boolean('banned').default(false),
  banReason: text('ban_reason'),
  banExpires: timestamp('ban_expires'),

  image: text('image'),

  ...timestamps(),
})

export const session = pgTable(
  'session',
  {
    id: uuidv7('id').primaryKey(),
    userId: uuid('user_id')
      .references(() => user.id, {onDelete: 'cascade'})
      .notNull(),
    activeOrganizationId: text('active_organization_id'),
    activeTeamId: text('active_team_id'),
    impersonatedBy: text('impersonated_by'),

    token: text('token').notNull().unique(),

    expiresAt: timestamp('expires_at').notNull(),

    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),

    ...timestamps(),
  },
  table => [index('session_userId_idx').on(table.userId)]
)

export const account = pgTable(
  'account',
  {
    id: uuidv7('id').primaryKey(),
    userId: uuid('user_id')
      .references(() => user.id, {onDelete: 'cascade'})
      .notNull(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    scope: text('scope'),

    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),

    accessTokenExpiresAt: timestamp('access_token_expires_at'),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),

    password: text('password'),

    ...timestamps(),
  },
  table => [index('account_userId_idx').on(table.userId)]
)

export const verification = pgTable(
  'verification',
  {
    id: uuidv7('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expires_at').notNull(),
    ...timestamps(),
  },
  table => [index('verification_identifier_idx').on(table.identifier)]
)

export const apikey = pgTable(
  'apikey',
  {
    id: uuidv7('id').primaryKey(),
    configId: text('config_id').default('default').notNull(),
    name: text('name'),
    start: text('start'),
    referenceId: text('reference_id').notNull(),
    prefix: text('prefix'),
    key: text('key').notNull(),
    refillInterval: integer('refill_interval'),
    refillAmount: integer('refill_amount'),
    lastRefillAt: timestamp('last_refill_at'),
    enabled: boolean('enabled').default(true),
    rateLimitEnabled: boolean('rate_limit_enabled').default(true),
    rateLimitTimeWindow: integer('rate_limit_time_window').default(86400000),
    rateLimitMax: integer('rate_limit_max').default(10),
    requestCount: integer('request_count').default(0),
    remaining: integer('remaining'),
    lastRequest: timestamp('last_request'),
    expiresAt: timestamp('expires_at'),
    permissions: text('permissions'),
    metadata: text('metadata'),
    ...timestamps(),
  },
  table => [
    index('apikey_configId_idx').on(table.configId),
    index('apikey_referenceId_idx').on(table.referenceId),
    index('apikey_key_idx').on(table.key),
  ]
)

export const deviceCode = pgTable(
  'device_code',
  {
    id: uuidv7('id').primaryKey(),
    deviceCode: text('device_code').notNull(),
    userCode: text('user_code').notNull(),
    userId: text('user_id'),
    expiresAt: timestamp('expires_at').notNull(),
    status: text('status').notNull(),
    lastPolledAt: timestamp('last_polled_at'),
    pollingInterval: integer('polling_interval'),
    clientId: text('client_id'),
    scope: text('scope'),
  },
  table => [
    uniqueIndex('deviceCode_deviceCode_uidx').on(table.deviceCode),
    uniqueIndex('deviceCode_userCode_uidx').on(table.userCode),
  ]
)

export const organization = pgTable(
  'organization',
  {
    id: uuidv7('id').primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull().unique(),
    logo: text('logo'),
    metadata: text('metadata'),
    ...timestamps(),
  },
  table => [uniqueIndex('organization_slug_uidx').on(table.slug)]
)

export const member = pgTable(
  'member',
  {
    id: uuidv7('id').primaryKey(),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organization.id, {onDelete: 'cascade'}),
    userId: uuid('user_id')
      .notNull()
      .references(() => user.id, {onDelete: 'cascade'}),
    role: text('role').$type<WorkspaceRole>().notNull(),
    onboardingCompletedAt: timestamp('onboarding_completed_at'),
    ...timestamps(),
  },
  table => [
    index('member_organizationId_idx').on(table.organizationId),
    index('member_userId_idx').on(table.userId),
    uniqueIndex('member_organizationId_userId_idx').on(table.organizationId, table.userId),
  ]
)

export const team = pgTable(
  'team',
  {
    id: uuidv7('id').primaryKey(),
    name: text('name').notNull(),
    description: text('description'),
    /** Maintained by better-auth (seat limits); hidden from its API responses. */
    memberCount: integer('member_count').default(0).notNull(),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organization.id, {onDelete: 'cascade'}),
    ...timestamps(),
  },
  table => [index('team_organizationId_idx').on(table.organizationId)]
)

export const teamMember = pgTable(
  'team_member',
  {
    id: uuidv7('id').primaryKey(),
    teamId: uuid('team_id')
      .notNull()
      .references(() => team.id, {onDelete: 'cascade'}),
    userId: uuid('user_id')
      .notNull()
      .references(() => user.id, {onDelete: 'cascade'}),
    role: text('role').default('member').notNull(),
    /** Hash of (teamId, userId) set by better-auth to prevent duplicate memberships; null on older rows. */
    membershipKey: text('membership_key').unique(),
    ...timestamps(),
  },
  table => [index('teamMember_teamId_idx').on(table.teamId), index('teamMember_userId_idx').on(table.userId)]
)

export const invitation = pgTable(
  'invitation',
  {
    id: uuidv7('id').primaryKey(),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organization.id, {onDelete: 'cascade'}),
    email: text('email').notNull(),
    role: text('role'),
    teamId: uuid('team_id'),
    status: text('status').default('pending').notNull(),
    expiresAt: timestamp('expires_at').notNull(),
    inviterId: uuid('inviter_id')
      .notNull()
      .references(() => user.id, {onDelete: 'cascade'}),
    ...timestamps(),
  },
  table => [
    index('invitation_organizationId_idx').on(table.organizationId),
    index('invitation_email_idx').on(table.email),
  ]
)

export const ssoProvider = pgTable('sso_provider', {
  id: uuidv7('id').primaryKey(),
  issuer: text('issuer').notNull(),
  oidcConfig: text('oidc_config'),
  samlConfig: text('saml_config'),
  userId: uuid('user_id')
    .notNull()
    .references(() => user.id, {onDelete: 'cascade'}),
  providerId: text('provider_id').notNull().unique(),
  organizationId: text('organization_id'),
  domain: text('domain').notNull(),
  domainVerified: boolean('domain_verified'),
})

export const userRelations = relations(user, ({many}) => ({
  sessions: many(session),
  accounts: many(account),
  members: many(member),
  invitations: many(invitation),
  teamMembers: many(teamMember),
  oauthClients: many(oauthClient),
  oauthRefreshTokens: many(oauthRefreshToken),
  oauthAccessTokens: many(oauthAccessToken),
  oauthConsents: many(oauthConsent),
}))

export const sessionRelations = relations(session, ({one, many}) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
  oauthRefreshTokens: many(oauthRefreshToken),
  oauthAccessTokens: many(oauthAccessToken),
}))

export const accountRelations = relations(account, ({one}) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}))

export const organizationRelations = relations(organization, ({many}) => ({
  members: many(member),
  invitations: many(invitation),
  teams: many(team),
}))

export const memberRelations = relations(member, ({one}) => ({
  organization: one(organization, {
    fields: [member.organizationId],
    references: [organization.id],
  }),
  user: one(user, {
    fields: [member.userId],
    references: [user.id],
  }),
}))

export const teamRelations = relations(team, ({one, many}) => ({
  organization: one(organization, {
    fields: [team.organizationId],
    references: [organization.id],
  }),
  members: many(teamMember),
}))

export const teamMemberRelations = relations(teamMember, ({one}) => ({
  team: one(team, {
    fields: [teamMember.teamId],
    references: [team.id],
  }),
  user: one(user, {
    fields: [teamMember.userId],
    references: [user.id],
  }),
}))

export const invitationRelations = relations(invitation, ({one}) => ({
  organization: one(organization, {
    fields: [invitation.organizationId],
    references: [organization.id],
  }),
  user: one(user, {
    fields: [invitation.inviterId],
    references: [user.id],
  }),
}))

export const ssoProviderRelations = relations(ssoProvider, ({one}) => ({
  user: one(user, {
    fields: [ssoProvider.userId],
    references: [user.id],
  }),
}))
