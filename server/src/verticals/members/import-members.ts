import {APIError} from 'better-auth/api'
import {eq} from 'drizzle-orm'
import prettyBytes from 'pretty-bytes'
import * as z from 'zod'

import {db} from '../../db/client'
import {user} from '../../db/tables/auth'
import {auth} from '../../lib/auth'
import {errors} from '../../lib/errors/catalog'
import type {UserAuthContext} from '../../zero/schema'
import {parseImportFile} from './parse-import-file'

export const MAX_FILE_SIZE = 10 * 10 ** 6

export async function importMembers({
  organization,
  file,
  headers,
}: {
  organization: UserAuthContext['organization']
  file: File
  headers: Headers
}): Promise<ImportMembersResult> {
  if (file.size > MAX_FILE_SIZE) {
    throw errors.INVALID_IMPORT({
      message: `File is too large. Maximum size is ${prettyBytes(MAX_FILE_SIZE)}.`,
    })
  }

  const {rows, errors: parseErrors} = await parseImportFile(file)

  const result: ImportMembersResult = {imported: 0, invited: 0, skipped: 0, errors: [...parseErrors]}

  for (const {rowNumber, email} of rows) {
    try {
      const [existing] = await db.select({id: user.id}).from(user).where(eq(user.email, email))

      if (existing) {
        await auth.api.addMember({
          body: {userId: existing.id, role: 'member', organizationId: organization.id},
        })
        result.imported++
      } else {
        await auth.api.createInvitation({
          headers,
          body: {email, role: 'member', organizationId: organization.id},
        })
        result.invited++
      }
    } catch (error) {
      if (isAlreadyMember(error) || isAlreadyInvited(error)) {
        result.skipped++
      } else {
        result.errors.push({row: rowNumber, email, reason: getErrorMessage(error)})
      }
    }
  }

  return result
}

export const ImportMemberError = z.object({
  row: z.number(),
  email: z.string().optional(),
  reason: z.string(),
})

export const ImportMembersResult = z.object({
  imported: z.number(),
  invited: z.number(),
  skipped: z.number(),
  errors: z.array(ImportMemberError),
})

export type ImportMembersResult = z.infer<typeof ImportMembersResult>

function isAlreadyMember(error: unknown) {
  return error instanceof APIError && error.body?.code === 'USER_IS_ALREADY_A_MEMBER_OF_THIS_ORGANIZATION'
}

function isAlreadyInvited(error: unknown) {
  return error instanceof APIError && error.body?.code === 'USER_IS_ALREADY_INVITED_TO_THIS_ORGANIZATION'
}

function getErrorMessage(error: unknown) {
  return error instanceof APIError
    ? error.body?.message || error.message
    : error instanceof Error
      ? error.message
      : 'Unknown error'
}
