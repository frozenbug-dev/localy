import {relations, sql} from 'drizzle-orm'
import {index, pgTable, text, timestamp, uniqueIndex, uuid} from 'drizzle-orm/pg-core'

import {organization, user} from './auth'
import {language, project, translationKey} from './projects'
import {timestamps, uuidv7} from './util'

/**
 * A discussion about the translation of a key in a language. It's tied to the key and language rather than to the
 * translation row, because that row may not have synced to the client yet when someone comments on a missing value.
 */
export const commentThread = pgTable(
  'comment_thread',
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
    /** `null` while the thread is open. */
    resolvedAt: timestamp('resolved_at'),
    resolvedByUserId: uuid('resolved_by_user_id').references(() => user.id, {onDelete: 'set null'}),
    ...timestamps(),
  },
  table => [
    index('commentThread_keyId_languageId_idx').on(table.keyId, table.languageId),
    // A cell has at most one open thread: it must be resolved before another one can start.
    uniqueIndex('commentThread_keyId_languageId_open_idx')
      .on(table.keyId, table.languageId)
      .where(sql`${table.resolvedAt} is null`),
  ]
)

export const comment = pgTable(
  'comment',
  {
    id: uuidv7('id').primaryKey(),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organization.id, {onDelete: 'cascade'}),
    projectId: uuid('project_id')
      .notNull()
      .references(() => project.id, {onDelete: 'cascade'}),
    threadId: uuid('thread_id')
      .notNull()
      .references(() => commentThread.id, {onDelete: 'cascade'}),
    // Comments stay readable after their author leaves the workspace.
    authorUserId: uuid('author_user_id').references(() => user.id, {onDelete: 'set null'}),
    body: text('body').notNull(),
    ...timestamps(),
  },
  table => [index('comment_threadId_idx').on(table.threadId)]
)

export const commentThreadRelations = relations(commentThread, ({one, many}) => ({
  project: one(project, {
    fields: [commentThread.projectId],
    references: [project.id],
  }),
  key: one(translationKey, {
    fields: [commentThread.keyId],
    references: [translationKey.id],
  }),
  language: one(language, {
    fields: [commentThread.languageId],
    references: [language.id],
  }),
  resolvedBy: one(user, {
    fields: [commentThread.resolvedByUserId],
    references: [user.id],
  }),
  comments: many(comment),
}))

export const commentRelations = relations(comment, ({one}) => ({
  thread: one(commentThread, {
    fields: [comment.threadId],
    references: [commentThread.id],
  }),
  author: one(user, {
    fields: [comment.authorUserId],
    references: [user.id],
  }),
}))
