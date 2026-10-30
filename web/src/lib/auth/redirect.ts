import type {AuthContext} from 'server/zero/schema'

export function safeRedirect(requested: string | undefined, session: AuthContext): string {
  if (requested && requested.startsWith('/') && !requested.startsWith('//')) {
    if (session.role === 'admin' && requested.startsWith('/admin')) return requested
    if (session.role === 'user' && !requested.startsWith('/admin')) return requested
  }
  return session.role === 'admin' ? '/admin' : `/${session.organization.slug}`
}
