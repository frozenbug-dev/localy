import {useMutation} from '@tanstack/react-query'

import {importTranslations, uploadProjectLogo} from '#/lib/api-sdk'
import {toApiError} from '#/lib/api/api-error'

/** Uploads a project logo; the new URL reaches the UI through Zero's project sync, so nothing is invalidated. */
export function useUploadProjectLogo(projectId: string) {
  const {
    mutate: upload,
    mutateAsync: uploadAsync,
    ...mutation
  } = useMutation({
    async mutationFn(file: File) {
      const {data} = await uploadProjectLogo({path: {projectId}, body: {file}, throwOnError: true})
      return data
    },
    retry: false,
  })

  return {upload, uploadAsync, ...mutation}
}

/**
 * Imports translation files (JSON or zip). Each file is sent with its path in the picked folder, which tells the
 * server its namespace. The imported rows reach the UI through Zero, so nothing is invalidated.
 */
export function useImportTranslations(projectId: string) {
  const {mutate: importFiles, ...mutation} = useMutation({
    async mutationFn(files: File[]) {
      const {data, error} = await importTranslations({
        path: {projectId},
        body: {files, paths: files.map(file => file.webkitRelativePath || file.name)},
      })
      if (error) throw toApiError(error)
      return data
    },
    retry: false,
  })

  return {importFiles, ...mutation}
}
