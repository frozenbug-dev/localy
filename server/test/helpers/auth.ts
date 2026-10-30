import {createHmac, randomUUID} from 'node:crypto'

import {faker} from '@faker-js/faker'
import {eq} from 'drizzle-orm'

import {db} from '../../src/db/client'
import * as t from '../../src/db/schema'
import {ENV} from '../../src/env'

export const COOKIE_NAME = `${ENV.APP_NAME}.session_token`

export interface TestUser {
  id: string
  email: string
  headers: Headers
}

export async function createTestUser(): Promise<TestUser> {
  const firstName = faker.person.firstName()
  const lastName = faker.person.lastName()
  const email = faker.internet.email({
    firstName,
    lastName,
  })

  const token = randomUUID().replace(/-/g, '')
  const expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)

  const [user] = await db
    .insert(t.user)
    .values({
      name: `${firstName} ${lastName}`,
      email,
      username: faker.internet.username({firstName, lastName}),
      emailVerified: true,
      role: 'user',
      banned: false,
    })
    .returning()

  await db.insert(t.session).values({
    userId: user.id,
    token,
    expiresAt,
    ipAddress: '127.0.0.1',
    userAgent: 'vitest',
  })

  return {
    id: user.id,
    email,
    headers: new Headers({
      Cookie: createSessionCookie(token),
    }),
  }
}

export async function deleteTestUser(email: string) {
  await db.delete(t.user).where(eq(t.user.email, email))
}

export function createSessionCookie(token: string): string {
  const signature = createHmac('sha256', ENV.AUTH.SECRET).update(token).digest('base64')
  const signedValue = encodeURIComponent(`${token}.${signature}`)
  return `${COOKIE_NAME}=${signedValue}`
}
