import {redirect} from '@tanstack/react-router'
import type {Actor} from 'xstate'
import {waitFor} from 'xstate'

import type {authMachine} from './machine'

type AuthActor = Actor<typeof authMachine>

type RequireOptions =
  | {require: 'user'; redirectTo: string}
  | {require: 'admin'; redirectTo: string}
  | {require: 'session'; redirectTo: string} // logged in, role doesn't matter (e.g. /start)

export async function requireAuth(auth: AuthActor, opts: RequireOptions) {
  if (auth.getSnapshot().matches('checking')) {
    await waitFor(auth, s => !s.matches('checking'), {timeout: 5000})
  }

  const snapshot = auth.getSnapshot()

  if (snapshot.matches('needsVerification')) {
    throw redirect({to: '/auth/verify', search: {redirect: opts.redirectTo}})
  }

  if (snapshot.matches('unauthenticated')) {
    throw redirect({to: '/auth', search: {redirect: opts.redirectTo}})
  }

  if (snapshot.matches('needsWorkspace')) {
    if (opts.require === 'admin') {
      throw redirect({to: '/auth'})
    }
    throw redirect({to: '/start', search: {redirect: opts.redirectTo}})
  }

  const session = snapshot.context.session
  if (!session) {
    throw redirect({to: '/auth', search: {redirect: opts.redirectTo}})
  }

  // if a `user` tries to access `admin` panel, boot to his workspace
  if (opts.require === 'admin') {
    if (session.role !== 'admin') {
      throw redirect({to: '/$workspace', params: {workspace: session.organization.id}})
    }
  }

  if (opts.require === 'user' && session.role === 'admin') {
    throw redirect({to: '/admin'})
  }

  return {session}
}
