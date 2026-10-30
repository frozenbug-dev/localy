import type {MiddlewareHandler} from 'hono'

import type {AuthContext} from '../../zero/schema'
import {auth} from '../auth'
import {errors} from '../errors/catalog'
import {useWideLog} from '../logger'

type AuthEnv = {
  Variables: {
    log: {set: (data: Record<string, unknown>) => void}
    auth: AuthContext
  }
}

export function withAuthentication(): MiddlewareHandler<AuthEnv> {
  return async (c, next) => {
    const log = useWideLog()

    const [session, activeMembership, organization] = await Promise.all([
      auth.api.getSession({headers: c.req.raw.headers}),
      auth.api.getActiveMember({headers: c.req.raw.headers}),
      auth.api.getFullOrganization({headers: c.req.raw.headers}),
    ])

    if (!session || !activeMembership || !organization) throw errors.UNAUTHORIZED()

    log.set({
      user: {
        id: session.user.id,
        email: session.user.email,
        role: session.user.role,
      },
    })

    if (session.user.role === 'admin') {
      c.set('auth', {
        role: 'admin',
        user: {
          id: session.user.id,
          email: session.user.email,
        },
      })
    } else {
      c.set('auth', {
        role: 'user',
        user: {
          id: session.user.id,
          email: session.user.email,
          name: session.user.name,
          username: session.user.username || session.user.name,
        },
        organization: {
          id: activeMembership.organizationId,
          role: activeMembership.role,
          slug: organization.slug,
        },
      })

      log.set({
        organization: {
          id: activeMembership.organizationId,
          role: activeMembership.role,
          slug: organization.slug,
        },
      })
    }

    return next()
  }
}

export function onlyAdmin(): MiddlewareHandler<{Variables: {auth: AuthContext}}> {
  return onlyRole('admin')
}

export function onlyRole(role: AuthContext['role']): MiddlewareHandler<{Variables: {auth: AuthContext}}> {
  return async (c, next) => {
    const ctx = c.get('auth')

    if (ctx.role !== role) throw errors.FORBIDDEN()

    return next()
  }
}

export function onlyOrgAdmin(): MiddlewareHandler<{Variables: {auth: AuthContext}}> {
  return async (c, next) => {
    const ctx = c.get('auth')

    if (ctx.role !== 'user' || ctx.organization.role === 'member') throw errors.FORBIDDEN()

    return next()
  }
}
