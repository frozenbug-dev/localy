import {relations} from 'drizzle-orm'
import {boolean, index, jsonb, pgTable, text, timestamp, uuid} from 'drizzle-orm/pg-core'

import {organization} from './auth'
import {project} from './projects'
import type {PublishPathPreset, PublishProvider} from './publish-presets'
import {timestamps, uuidv7} from './util'

/** A storage (e.g. an S3 bucket behind a CDN) that a project's translation files are published to. */
export const publishTarget = pgTable(
  'publish_target',
  {
    id: uuidv7('id').primaryKey(),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organization.id, {onDelete: 'cascade'}),
    projectId: uuid('project_id')
      .notNull()
      .references(() => project.id, {onDelete: 'cascade'}),
    name: text('name').notNull(),
    provider: text('provider').$type<PublishProvider>().notNull(),
    pathPreset: text('path_preset').$type<PublishPathPreset>().default('tolgee').notNull(),
    enabled: boolean('enabled').default(true).notNull(),
    /** Provider specific settings; secret fields are encrypted (see the publishing vertical). Never synced to clients. */
    config: jsonb('config').$type<Record<string, unknown>>().notNull(),
    /** Path → sha256 of every file in the last publish, so unchanged files are skipped and stale ones deleted. */
    publishedFiles: jsonb('published_files').$type<Record<string, string>>().default({}).notNull(),
    lastPublishedAt: timestamp('last_published_at'),
    lastPublishError: text('last_publish_error'),
    ...timestamps(),
  },
  table => [index('publishTarget_projectId_idx').on(table.projectId)]
)

export const publishTargetRelations = relations(publishTarget, ({one}) => ({
  project: one(project, {
    fields: [publishTarget.projectId],
    references: [project.id],
  }),
}))
