import {glob} from 'node:fs/promises'

/**
 * A utility that globs and imports files from a given path.
 * All files **must** provide a `function` as default export, which is the value of the return.
 */
export async function loadInitializers<T>(path: string): Promise<T[]> {
  const jobFiles = await Array.fromAsync(glob(path))

  const handlers = await Promise.all(
    jobFiles.map(async file => {
      const {default: handler} = await import(file)

      return handler as T
    })
  )

  return handlers as T[]
}
