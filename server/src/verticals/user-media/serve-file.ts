import {Readable} from 'node:stream'

import {storage} from '../../lib/storage'

export async function serveFile(path: string): Promise<{stream: ReadableStream; mimeType: string}> {
  // maybe we can improve this so we don't read the file twice
  const [fileStream, mimeType] = await Promise.all([storage.read(path), storage.mimeType(path)])

  return {
    stream: Readable.toWeb(fileStream) as ReadableStream,
    mimeType,
  }
}
