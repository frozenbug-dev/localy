import {Readable} from 'node:stream'

import {eq} from 'drizzle-orm'
import {nanoid} from 'nanoid'
import prettyBytes from 'pretty-bytes'

import {db} from '../../db/client'
import {user} from '../../db/tables/auth'
import {ENV} from '../../env'
import {USER_MEDIA_PREFIX} from '../../lib/constants'
import {errors} from '../../lib/errors/catalog'
import {transformImageStream} from '../../lib/image-transform'
import {storage} from '../../lib/storage'

export const MAX_FILE_SIZE = 5 * 10 ** 6

export async function uploadProfilePicture(userId: string, file: File): Promise<{image: string}> {
  if (file.size > MAX_FILE_SIZE) {
    throw errors.UPLOAD_ERROR({
      message: `File is too large. Maximum size is ${prettyBytes(MAX_FILE_SIZE)}.`,
    })
  }

  const inputStream = Readable.fromWeb(file.stream() as any)
  const outputStream = transformImageStream(inputStream, {
    width: 256,
    height: 256,
  })

  const path = `${USER_MEDIA_PREFIX}/${userId}/profile-picture-${nanoid(2)}.webp`
  const publicUrl = new URL(path, ENV.STORAGE.PUBLIC_URL)

  const uploadPromise = storage.write(path, outputStream, {
    mimeType: 'image/webp',
  })

  const errorPromise = new Promise<never>((_, reject) => {
    inputStream.on('error', () => reject(errors.UPLOAD_ERROR()))
    outputStream.on('error', () => reject(errors.UPLOAD_ERROR()))
  })

  await Promise.race([uploadPromise, errorPromise])

  await db.update(user).set({image: publicUrl.toString()}).where(eq(user.id, userId))

  return {image: publicUrl.toString()}
}
