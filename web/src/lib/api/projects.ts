import {useMutation} from '@tanstack/react-query'

import {uploadProjectLogo} from '#/lib/api-sdk'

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
