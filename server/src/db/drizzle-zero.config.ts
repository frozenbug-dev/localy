import {drizzleZeroConfig} from 'drizzle-zero'

import * as drizzleSchema from './schema'

export default drizzleZeroConfig(drizzleSchema, {
  casing: 'camelCase',
  // Specify which tables and columns to include in the Zero schema.
  // This allows for the "expand/migrate/contract" pattern recommended in the Zero docs.

  // All tables/columns must be defined, but can be omitted or set to false to exclude them from the Zero schema.
  // additionally, if specific columns need to be hidden, it's possible.
  tables: {
    user: true,
    member: true,
    project: true,
    projectMember: true,
    projectMemberLanguage: true,
    language: true,
    namespace: true,
    translationKey: true,
    translation: true,
    commentThread: true,
    comment: true,
    // Omitted on purpose: config (holds encrypted secrets) and publishedFiles (internal job state).
    publishTarget: {
      id: true,
      organizationId: true,
      projectId: true,
      name: true,
      provider: true,
      pathPreset: true,
      enabled: true,
      lastPublishedAt: true,
      lastPublishError: true,
      createdAt: true,
      updatedAt: true,
    },
  },

  // https://github.com/0xcadams/drizzle-zero?tab=readme-ov-file#many-to-many-relationships
  // Do not use the same name as any existing relationships
  manyToMany: {
    projectMember: {assignedLanguages: ['projectMemberLanguage', 'language']},
  },
  suppressDefaultsWarning: true,
})
