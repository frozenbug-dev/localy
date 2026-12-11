import {relations} from 'drizzle-orm'
import {boolean, index, integer, pgTable, text, unique, uniqueIndex, uuid} from 'drizzle-orm/pg-core'

import {
  type AppearanceColor,
  DEFAULT_NAMESPACE_COLOR,
  DEFAULT_NAMESPACE_ICON,
  DEFAULT_PROJECT_COLOR,
  type NamespaceIcon,
} from './appearance'
import {member, organization, user} from './auth'
import {commentThread} from './comments'
import type {ProjectRole} from './project-roles'
import {publishTarget} from './publish-targets'
import {timestamps, uuidv7} from './util'

export const project = pgTable(
  'project',
  {
    id: uuidv7('id').primaryKey(),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organization.id, {onDelete: 'cascade'}),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    description: text('description'),
    color: text('color').$type<AppearanceColor>().default(DEFAULT_PROJECT_COLOR).notNull(),
    /** Public URL of the uploaded logo (see the projects vertical); null shows the colored initials. */
    logo: text('logo'),
    ownerMemberId: uuid('owner_member_id').references(() => member.id, {onDelete: 'set null'}),
    // Maintained by database triggers (see the project_counters migration): the translations grid sizes its virtual
    // list with it before any key has loaded. Translation progress uses Zero's count aggregates instead.
    keyCount: integer('key_count').default(0).notNull(),
    ...timestamps(),
  },
  table => [uniqueIndex('project_organizationId_slug_idx').on(table.organizationId, table.slug)]
)

export const projectMember = pgTable(
  'project_member',
  {
    id: uuidv7('id').primaryKey(),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organization.id, {onDelete: 'cascade'}),
    projectId: uuid('project_id')
      .notNull()
      .references(() => project.id, {onDelete: 'cascade'}),
    userId: uuid('user_id')
      .notNull()
      .references(() => user.id, {onDelete: 'cascade'}),
    role: text('role').$type<ProjectRole>().notNull(),
    ...timestamps(),
  },
  table => [
    uniqueIndex('projectMember_projectId_userId_idx').on(table.projectId, table.userId),
    index('projectMember_userId_idx').on(table.userId),
  ]
)

/** Languages a translator may edit; ignored for other roles (see `assertCanTranslate`). */
export const projectMemberLanguage = pgTable(
  'project_member_language',
  {
    id: uuidv7('id').primaryKey(),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organization.id, {onDelete: 'cascade'}),
    projectId: uuid('project_id')
      .notNull()
      .references(() => project.id, {onDelete: 'cascade'}),
    projectMemberId: uuid('project_member_id')
      .notNull()
      .references(() => projectMember.id, {onDelete: 'cascade'}),
    languageId: uuid('language_id')
      .notNull()
      .references(() => language.id, {onDelete: 'cascade'}),
    ...timestamps(),
  },
  table => [
    uniqueIndex('projectMemberLanguage_projectMemberId_languageId_idx').on(table.projectMemberId, table.languageId),
    index('projectMemberLanguage_languageId_idx').on(table.languageId),
  ]
)

export const language = pgTable(
  'language',
  {
    id: uuidv7('id').primaryKey(),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organization.id, {onDelete: 'cascade'}),
    projectId: uuid('project_id')
      .notNull()
      .references(() => project.id, {onDelete: 'cascade'}),
    code: text('code').notNull(),
    name: text('name').notNull(),
    isBase: boolean('is_base').default(false).notNull(),
    ...timestamps(),
  },
  table => [uniqueIndex('language_projectId_code_idx').on(table.projectId, table.code)]
)

export const namespace = pgTable(
  'namespace',
  {
    id: uuidv7('id').primaryKey(),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organization.id, {onDelete: 'cascade'}),
    projectId: uuid('project_id')
      .notNull()
      .references(() => project.id, {onDelete: 'cascade'}),
    name: text('name').notNull(),
    icon: text('icon').$type<NamespaceIcon>().default(DEFAULT_NAMESPACE_ICON).notNull(),
    color: text('color').$type<AppearanceColor>().default(DEFAULT_NAMESPACE_COLOR).notNull(),
    ...timestamps(),
  },
  table => [uniqueIndex('namespace_projectId_name_idx').on(table.projectId, table.name)]
)

export const translationKey = pgTable(
  'translation_key',
  {
    id: uuidv7('id').primaryKey(),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organization.id, {onDelete: 'cascade'}),
    projectId: uuid('project_id')
      .notNull()
      .references(() => project.id, {onDelete: 'cascade'}),
    // Deleting a namespace moves its keys to the default namespace instead of deleting translations.
    namespaceId: uuid('namespace_id').references(() => namespace.id, {onDelete: 'set null'}),
    name: text('name').notNull(),
    description: text('description'),
    ...timestamps(),
  },
  table => [
    unique('translationKey_projectId_namespaceId_name_unique')
      .on(table.projectId, table.namespaceId, table.name)
      .nullsNotDistinct(),
    index('translationKey_projectId_name_idx').on(table.projectId, table.name),
    index('translationKey_namespaceId_idx').on(table.namespaceId),
  ]
)

export const translation = pgTable(
  'translation',
  {
    id: uuidv7('id').primaryKey(),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organization.id, {onDelete: 'cascade'}),
    projectId: uuid('project_id')
      .notNull()
      .references(() => project.id, {onDelete: 'cascade'}),
    keyId: uuid('key_id')
      .notNull()
      .references(() => translationKey.id, {onDelete: 'cascade'}),
    languageId: uuid('language_id')
      .notNull()
      .references(() => language.id, {onDelete: 'cascade'}),
    /**
     * `null` means untranslated. Every key has a row per language of its project (created by triggers, see the
     * `0010` migration), so missing translations can be queried as rows, which Zero supports, instead of `NOT EXISTS`.
     */
    value: text('value'),
    /**
     * Whether a person reviewed the value (see `verificationAfterWrite`). Unverified non-base rows make up the
     * translation queue. A changed base-language value unverifies the key's other languages (trigger, `0013`).
     */
    isVerified: boolean('is_verified').notNull().default(false),
    ...timestamps(),
  },
  table => [
    uniqueIndex('translation_keyId_languageId_idx').on(table.keyId, table.languageId),
    index('translation_projectId_languageId_idx').on(table.projectId, table.languageId),
    index('translation_projectId_isVerified_idx').on(table.projectId, table.isVerified),
  ]
)

export const projectRelations = relations(project, ({one, many}) => ({
  organization: one(organization, {
    fields: [project.organizationId],
    references: [organization.id],
  }),
  owner: one(member, {
    fields: [project.ownerMemberId],
    references: [member.id],
  }),
  members: many(projectMember),
  languages: many(language),
  namespaces: many(namespace),
  keys: many(translationKey),
  publishTargets: many(publishTarget),
}))

export const projectMemberRelations = relations(projectMember, ({one, many}) => ({
  project: one(project, {
    fields: [projectMember.projectId],
    references: [project.id],
  }),
  user: one(user, {
    fields: [projectMember.userId],
    references: [user.id],
  }),
  languageAssignments: many(projectMemberLanguage),
}))

export const projectMemberLanguageRelations = relations(projectMemberLanguage, ({one}) => ({
  projectMember: one(projectMember, {
    fields: [projectMemberLanguage.projectMemberId],
    references: [projectMember.id],
  }),
  language: one(language, {
    fields: [projectMemberLanguage.languageId],
    references: [language.id],
  }),
}))

export const languageRelations = relations(language, ({one, many}) => ({
  project: one(project, {
    fields: [language.projectId],
    references: [project.id],
  }),
  translations: many(translation),
  memberAssignments: many(projectMemberLanguage),
}))

export const namespaceRelations = relations(namespace, ({one, many}) => ({
  project: one(project, {
    fields: [namespace.projectId],
    references: [project.id],
  }),
  keys: many(translationKey),
}))

export const translationKeyRelations = relations(translationKey, ({one, many}) => ({
  project: one(project, {
    fields: [translationKey.projectId],
    references: [project.id],
  }),
  namespace: one(namespace, {
    fields: [translationKey.namespaceId],
    references: [namespace.id],
  }),
  translations: many(translation),
  commentThreads: many(commentThread),
}))

export const translationRelations = relations(translation, ({one}) => ({
  project: one(project, {
    fields: [translation.projectId],
    references: [project.id],
  }),
  key: one(translationKey, {
    fields: [translation.keyId],
    references: [translationKey.id],
  }),
  language: one(language, {
    fields: [translation.languageId],
    references: [language.id],
  }),
}))
