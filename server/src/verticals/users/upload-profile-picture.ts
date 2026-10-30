import {eq} from 'drizzle-orm'

import {db} from '../../db/client'
import {user} from '../../db/tables/auth'
import {MAX_IMAGE_SIZE, storeSquareImage} from '../../lib/stored-image'

export const MAX_FILE_SIZE = MAX_IMAGE_SIZE

export async function uploadProfilePicture(userId: string, file: File): Promise<{image: string}> {
  const image = await storeSquareImage(file, {folder: userId, name: 'profile-picture', size: 256})
  await db.update(user).set({image}).where(eq(user.id, userId))

  return {image}
}
