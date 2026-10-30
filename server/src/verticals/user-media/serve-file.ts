import {Readable} from 'node:stream'

import {useWideLog} from '../../lib/logger'
import {storage} from '../../lib/storage'

export class MediaFileNotFound extends Error {}

export async function serveFile(path: string): Promise<{stream: ReadableStream; mimeType: string}> {
  // Check before responding: otherwise a missing file only fails once the 200 is already streaming,
  // and that late read error used to crash the whole process. Paths escaping the storage root
  // make Flystorage throw here as well.
  if (!(await storage.fileExists(path))) throw new MediaFileNotFound(path)

  const [fileStream, mimeType] = await Promise.all([storage.read(path), storage.mimeType(path)])
  // The file can still disappear or fail mid-read; a stream error without a listener kills Node.
  fileStream.on('error', error => useWideLog().error(error))

  return {
    stream: Readable.toWeb(fileStream) as ReadableStream,
    mimeType,
  }
}
