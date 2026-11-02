import {strFromU8, unzipSync} from 'fflate'
import prettyBytes from 'pretty-bytes'

import {errors} from '../../lib/errors/catalog'

/** Caps what archives expand to, so a small zip can't fill the server's memory. */
export const MAX_EXTRACTED_SIZE = 100 * 10 ** 6

export interface ImportUpload {
  /** The file's path relative to the picked folder, or just its name. */
  path: string
  file: File
}

export interface ImportFile {
  path: string
  content: string
}

/**
 * Turns uploads into JSON files: archives are expanded, other files are dropped, and the folder every path shares
 * (the picked folder, or a zip's wrapper folder) is removed, so paths start at the translation layout.
 */
export async function collectImportFiles(uploads: ImportUpload[]): Promise<ImportFile[]> {
  const files: ImportFile[] = []
  const extraction = {remainingBytes: MAX_EXTRACTED_SIZE}

  for (const {path, file} of uploads) {
    const bytes = new Uint8Array(await file.arrayBuffer())
    if (isZip(path)) files.push(...readZip({path, bytes, extraction}))
    else files.push({path: normalizePath(path), content: strFromU8(bytes)})
  }

  return withoutSharedFolder(files.filter(file => isTranslationFile(file.path)))
}

function isZip(path: string) {
  return path.toLowerCase().endsWith('.zip')
}

interface ZipRead {
  path: string
  bytes: Uint8Array
  /** Shared by every archive in one import, so the cap applies to all of them together. */
  extraction: {remainingBytes: number}
}

function readZip({path, bytes, extraction}: ZipRead): ImportFile[] {
  let tooLarge = false
  let entries: Record<string, Uint8Array>

  try {
    entries = unzipSync(bytes, {
      filter(entry) {
        if (!isTranslationFile(normalizePath(entry.name))) return false
        extraction.remainingBytes -= entry.originalSize
        tooLarge ||= extraction.remainingBytes < 0
        return !tooLarge
      },
    })
  } catch {
    throw errors.INVALID_IMPORT({message: `${path} is not a valid zip archive.`})
  }

  if (tooLarge) {
    throw errors.INVALID_IMPORT({
      message: `The archives expand to more than ${prettyBytes(MAX_EXTRACTED_SIZE)} of translation files.`,
    })
  }

  return Object.entries(entries).map(([entryPath, content]) => ({
    path: normalizePath(entryPath),
    content: strFromU8(content),
  }))
}

function normalizePath(path: string) {
  return path.replaceAll('\\', '/').replace(/^\/+/, '')
}

/** JSON files, minus macOS archive metadata and hidden files. */
function isTranslationFile(path: string) {
  const segments = path.split('/')
  if (segments[0] === '__MACOSX' || segments.some(segment => segment.startsWith('.'))) return false
  return path.toLowerCase().endsWith('.json')
}

function withoutSharedFolder(files: ImportFile[]): ImportFile[] {
  const folder = sharedFolder(files.map(file => file.path))
  if (!folder) return files
  return files.map(file => ({...file, path: file.path.slice(folder.length)}))
}

/** The longest folder prefix (with its trailing slash) of every path; empty when they don't share one. */
function sharedFolder(paths: string[]) {
  const folderLists = paths.map(path => path.split('/').slice(0, -1))
  const [first = []] = folderLists

  const shared: string[] = []
  for (const [index, folder] of first.entries()) {
    if (!folderLists.every(folders => folders[index] === folder)) break
    shared.push(folder)
  }

  return shared.length > 0 ? `${shared.join('/')}/` : ''
}
