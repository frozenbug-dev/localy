declare module '@rocicorp/zero' {
  interface DefaultTypes {
    context: AuthContext
  }
}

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
    role: 'owner' | 'admin' | 'member'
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
