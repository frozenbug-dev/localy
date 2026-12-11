declare module '@rocicorp/zero' {
  interface DefaultTypes {
    context: AuthContext
  }
}

import type {WorkspaceRole} from '../db/tables/workspace-roles'

export interface AdminAuthContext {
  role: 'admin'
  user: {
    id: string
    email: string
  }
}

export interface UserAuthContext {
  role: 'user'
  user: {
    id: string
    email: string
    name: string
    username: string
  }
  organization: {
    id: string
    slug: string
    role: WorkspaceRole
  }
}

export type AuthContext = AdminAuthContext | UserAuthContext

export type {User} from './schema.gen'
export {builder, schema, zql} from './schema.gen'

import type {Member as MemberRow, User as UserRow} from './schema.gen'

export {type MemberRow, type UserRow}

export interface Member extends MemberRow {
  user?: UserRow
}

export type {
  Comment as CommentRow,
  CommentThread as CommentThreadRow,
  Language,
  Namespace,
  Project,
  ProjectMember as ProjectMemberRow,
  ProjectMemberLanguage,
  PublishTarget,
  Translation,
  TranslationKey as TranslationKeyRow,
} from './schema.gen'
export {hasProjectRole, projectRoles, type ProjectRole} from '../db/tables/project-roles'
export {workspaceRoles, type WorkspaceRole} from '../db/tables/workspace-roles'
export {translationProgress, type TranslationProgress} from './util/translation-progress'
export {
  appearanceColors,
  type AppearanceColor,
  DEFAULT_NAMESPACE_COLOR,
  DEFAULT_NAMESPACE_ICON,
  DEFAULT_PROJECT_COLOR,
  namespaceIcons,
  type NamespaceIcon,
} from '../db/tables/appearance'
export {publishPathPresets, type PublishPathPreset} from '../db/tables/publish-presets'
export {describeLocale, isLanguageCode, languageFieldsFor, type LocaleOption} from '../db/tables/locales'

import type {
  Comment as CommentBaseRow,
  CommentThread as CommentThreadBaseRow,
  Language as LanguageRow,
  Namespace as NamespaceRow,
  Project as ProjectRow,
  ProjectMember as ProjectMemberBaseRow,
  Translation as TranslationRow,
  TranslationKey as TranslationKeyBaseRow,
} from './schema.gen'

export interface ProjectMember extends ProjectMemberBaseRow {
  user?: UserRow
  assignedLanguages?: readonly LanguageRow[]
}

export interface ProjectListItem extends ProjectRow {
  languages: readonly LanguageRow[]
}

export interface ProjectWithRelations extends ProjectRow {
  languages: readonly LanguageRow[]
  namespaces: readonly NamespaceRow[]
  /** Only the current user's membership, with the languages they may translate. */
  members: readonly ProjectMember[]
}

export interface TranslationKey extends TranslationKeyBaseRow {
  namespace?: NamespaceRow
  translations: readonly TranslationRow[]
  /** Only the open threads (one at most per language), loaded by the translations grid and queue. */
  commentThreads?: readonly CommentThreadBaseRow[]
}

export interface Comment extends CommentBaseRow {
  author?: UserRow
}

export interface CommentThread extends CommentThreadBaseRow {
  resolvedBy?: UserRow
  comments: readonly Comment[]
}
