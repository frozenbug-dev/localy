import {Readable} from 'node:stream'

import {nanoid} from 'nanoid'
import prettyBytes from 'pretty-bytes'

import {ENV} from '../env'
import {USER_MEDIA_PREFIX} from './constants'
import {errors} from './errors/catalog'
import {transformImageStream} from './image-transform'
import {storage} from './storage'

export const MAX_IMAGE_SIZE = 5 * 10 ** 6

interface StoreSquareImageOptions {
  /** Folder under the user-media prefix, e.g. `users/<id>` or `projects/<id>`. */
  folder: string
  name: string
  size: number
}

/**
 * Resizes an uploaded image to a `size`×`size` WebP and stores it under user media.
 * Returns its public URL.
 */
export async function storeSquareImage(file: File, {folder, name, size}: StoreSquareImageOptions) {
  if (file.size > MAX_IMAGE_SIZE) {
    throw errors.UPLOAD_ERROR({message: `File is too large. Maximum size is ${prettyBytes(MAX_IMAGE_SIZE)}.`})
  }

  const inputStream = Readable.fromWeb(file.stream() as any)
  const outputStream = transformImageStream(inputStream, {width: size, height: size})
  // Media is served publicly, so the random part keeps URLs unguessable (and busts caches on re-upload).
  const path = `${USER_MEDIA_PREFIX}/${folder}/${name}-${nanoid(16)}.webp`

  const uploadPromise = storage.write(path, outputStream, {mimeType: 'image/webp'})
  const errorPromise = new Promise<never>((_, reject) => {
    inputStream.on('error', () => reject(errors.UPLOAD_ERROR()))
    outputStream.on('error', () => reject(errors.UPLOAD_ERROR()))
  })
  await Promise.race([uploadPromise, errorPromise])

  return new URL(path, ENV.STORAGE.PUBLIC_URL).toString()
}
