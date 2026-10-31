import type {UserAuthContext} from '../zero/schema'

interface WorkspaceMembership {
  user: {id: string; email: string; name: string; username?: string | null}
  organization: {id: string; slug: string}
  role: string
}

/** The context Zero mutators and queries run with, for a user acting inside one workspace. */
export function toUserAuthContext({user, organization, role}: WorkspaceMembership): UserAuthContext {
  return {
    role: 'user',
    user: {id: user.id, email: user.email, name: user.name, username: user.username || user.name},
    organization: {id: organization.id, slug: organization.slug, role: role as UserAuthContext['organization']['role']},
  }
}
