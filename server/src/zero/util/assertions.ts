import type {AdminAuthContext, AuthContext, UserAuthContext} from '../schema'
import {ZeroForbidden, ZeroUnauthorized} from './errors'

export function assertIsAuthenticated(ctx: AuthContext) {
  if (!ctx?.role) throw new ZeroUnauthorized()
}

export function assertIsUser(ctx: AuthContext): asserts ctx is UserAuthContext {
  if (ctx.role !== 'user') throw new ZeroForbidden()
}

export function assertIsAdmin(ctx: AuthContext): asserts ctx is AdminAuthContext {
  if (ctx.role !== 'admin') throw new ZeroForbidden()
}

export function assertIsOrganizationAdmin(ctx: AuthContext): asserts ctx is UserAuthContext {
  if (ctx.role !== 'user') throw new ZeroForbidden()
  if (ctx.organization.role === 'member') throw new ZeroForbidden()
}
