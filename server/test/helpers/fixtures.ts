import {test as baseTest} from 'vitest'

import {createTestUser, deleteTestUser} from './auth'

// oxlint-disable-next-line no-empty-pattern
export const withUser = baseTest.extend('user', {scope: 'file'}, async ({}, {onCleanup}) => {
  const user = await createTestUser()

  onCleanup(() => deleteTestUser(user.email))

  return user
})
