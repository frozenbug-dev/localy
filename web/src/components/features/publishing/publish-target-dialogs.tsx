import {toast} from 'sonner'

import {Alert, AlertDescription} from '#/components/ui/alert'
import {Dialog, DialogDescription, DialogHeader, DialogTitle} from '#/components/ui/dialog'
import {Spinner} from '#/components/ui/spinner'
import {createOverlay, type CreateOverlayProps} from '#/hooks/use-overlay.tsx'
import {useCreatePublishTarget, usePublishTarget, useUpdatePublishTarget} from '#/lib/api/publishing'

import {emptyPublishTargetValues, PublishTargetForm, toPublishTargetBody} from './publish-target-form'

const description = 'Translations are published to this storage a few seconds after they change.'

function CreatePublishTargetDialog({
  projectId,
  open,
  onOpenChange,
  onExitComplete,
}: CreateOverlayProps & {projectId: string}) {
  const {createAsync} = useCreatePublishTarget(projectId)

  return (
    <Dialog open={open} onOpenChange={onOpenChange} onExitComplete={onExitComplete} className="max-w-lg">
      <DialogHeader>
        <DialogTitle>New publish target</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <PublishTargetForm
        defaultValues={emptyPublishTargetValues}
        isEditing={false}
        submitLabel="Create target"
        onSubmit={async values => {
          const body = toPublishTargetBody(values)
          await createAsync({...body, config: {...body.config, secretAccessKey: values.secretAccessKey}})
          toast.success('Publish target created')
          onOpenChange?.({open: false})
        }}
      />
    </Dialog>
  )
}

/** Loads the target's config (secrets excluded) when it opens, since Zero never syncs it. */
function EditPublishTargetDialog({
  projectId,
  targetId,
  open,
  onOpenChange,
  onExitComplete,
}: CreateOverlayProps & {projectId: string; targetId: string}) {
  const {target, error} = usePublishTarget(projectId, open ? targetId : null)
  const {updateAsync} = useUpdatePublishTarget(projectId, targetId)

  return (
    <Dialog open={open} onOpenChange={onOpenChange} onExitComplete={onExitComplete} className="max-w-lg">
      <DialogHeader>
        <DialogTitle>Edit publish target</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}
      {!target && !error && (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      )}
      {target && (
        <PublishTargetForm
          defaultValues={{
            ...emptyPublishTargetValues,
            name: target.name,
            pathPreset: target.pathPreset,
            endpoint: target.config.endpoint ?? '',
            region: target.config.region,
            bucket: target.config.bucket,
            basePath: target.config.basePath ?? '',
            forcePathStyle: target.config.forcePathStyle ?? false,
            accessKeyId: target.config.accessKeyId,
          }}
          isEditing
          submitLabel="Save changes"
          onSubmit={async values => {
            await updateAsync(toPublishTargetBody(values))
            toast.success('Publish target updated')
            onOpenChange?.({open: false})
          }}
        />
      )}
    </Dialog>
  )
}

export const createPublishTargetDialog = createOverlay(CreatePublishTargetDialog)
export const editPublishTargetDialog = createOverlay(EditPublishTargetDialog)
