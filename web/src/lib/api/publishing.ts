import {skipToken, useMutation, useQuery, useQueryClient} from '@tanstack/react-query'

import {
  createPublishTarget,
  getPublishTarget,
  publishProject,
  updatePublishTarget,
  type CreatePublishTargetData,
  type UpdatePublishTargetData,
} from '#/lib/api-sdk'
import {toApiError} from '#/lib/api/api-error'
import {queries} from '#/lib/api/keys'

export type PublishTargetInput = NonNullable<CreatePublishTargetData['body']>
export type PublishTargetUpdateInput = NonNullable<UpdatePublishTargetData['body']>

/** The target's config without secrets; only loaded while the edit dialog is open (pass `null` otherwise). */
export function usePublishTarget(projectId: string, targetId: string | null) {
  const {data: target, ...query} = useQuery({
    ...queries.publishTargets.detail(targetId ?? ''),
    queryFn: targetId
      ? async () => {
          const {data, error} = await getPublishTarget({path: {projectId, targetId}})
          if (error) throw toApiError(error)
          return data
        }
      : skipToken,
    retry: false,
  })

  return {target, ...query}
}

// The target list syncs through Zero, so creating one doesn't invalidate anything.
export function useCreatePublishTarget(projectId: string) {
  const {
    mutate: create,
    mutateAsync: createAsync,
    ...mutation
  } = useMutation({
    async mutationFn(body: PublishTargetInput) {
      const {data, error} = await createPublishTarget({path: {projectId}, body})
      if (error) throw toApiError(error)
      return data
    },
    retry: false,
  })

  return {create, createAsync, ...mutation}
}

export function useUpdatePublishTarget(projectId: string, targetId: string) {
  const queryClient = useQueryClient()

  const {
    mutate: update,
    mutateAsync: updateAsync,
    ...mutation
  } = useMutation({
    async mutationFn(body: PublishTargetUpdateInput) {
      const {error} = await updatePublishTarget({path: {projectId, targetId}, body})
      if (error) throw toApiError(error)
    },
    async onSuccess() {
      await queryClient.invalidateQueries({queryKey: queries.publishTargets.detail(targetId).queryKey})
    },
    retry: false,
  })

  return {update, updateAsync, ...mutation}
}

export function usePublishProject(projectId: string) {
  const {
    mutate: publish,
    mutateAsync: publishAsync,
    ...mutation
  } = useMutation({
    async mutationFn() {
      const {error} = await publishProject({path: {projectId}})
      if (error) throw toApiError(error)
    },
    retry: false,
  })

  return {publish, publishAsync, ...mutation}
}
