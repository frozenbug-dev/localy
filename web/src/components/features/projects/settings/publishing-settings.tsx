import {Add01Icon, Delete02Icon, Edit02Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useQuery} from '@rocicorp/zero/react'
import {queries} from 'server/zero/queries'
import type {PublishTarget} from 'server/zero/schema'
import {toast} from 'sonner'

import {RowActionsMenu} from '#/components/blocks/row-actions-menu'
import {ShortDate} from '#/components/blocks/short-date'
import {
  createPublishTargetDialog,
  editPublishTargetDialog,
} from '#/components/features/publishing/publish-target-dialogs'
import {SettingsCard} from '#/components/layout/settings-card'
import {confirmDialog} from '#/components/shared/confirm-dialog'
import {Button} from '#/components/ui/button'
import {DropdownMenuItem} from '#/components/ui/dropdown-menu'
import {Switch} from '#/components/ui/switch'
import {usePublishProject} from '#/lib/api/publishing'
import {useZero} from '#/lib/zero/use-zero'

import {useCurrentProject} from '../current-project'

export function PublishingSettings() {
  const {project} = useCurrentProject()
  const [targets] = useQuery(queries.publishTargetQueries.listPublishTargets({projectId: project.id}))
  const {publish, isPending} = usePublishProject(project.id)

  function publishNow() {
    publish(undefined, {
      onSuccess: () => toast.success('Publishing started'),
      onError: error => toast.error(error.message),
    })
  }

  return (
    <SettingsCard
      title="Publishing"
      description="Push translation files to your own S3-compatible storage, e.g. behind a CDN. They are republished automatically after every change."
      footer={
        <>
          <Button
            variant="outline"
            isDisabled={isPending || !targets.some(target => target.enabled)}
            onPress={publishNow}
          >
            Publish now
          </Button>
          <Button onPress={() => void createPublishTargetDialog.open('create-publish-target', {projectId: project.id})}>
            <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
            Add target
          </Button>
        </>
      }
    >
      {targets.length === 0 ? (
        <p className="text-muted-foreground text-sm">No publish targets yet.</p>
      ) : (
        <ul className="divide-y rounded-lg border">
          {targets.map(target => (
            <PublishTargetRow key={target.id} target={target} />
          ))}
        </ul>
      )}

      <createPublishTargetDialog.Viewport />
      <editPublishTargetDialog.Viewport />
    </SettingsCard>
  )
}

function PublishTargetRow({target}: {target: PublishTarget}) {
  const {mutators, attemptMutation} = useZero()

  async function deleteTarget() {
    const result = await confirmDialog.open(`delete-publish-target-${target.id}`, {
      title: 'Delete publish target',
      description: `Stop publishing to ${target.name}? Files already published stay in the storage.`,
      confirmLabel: 'Delete',
      variant: 'destructive',
    })
    if (result !== 'confirmed') return

    await attemptMutation(mutators.publishTargets.delete({id: target.id}), async () => undefined)
  }

  return (
    <li className="flex items-center gap-3 px-3 py-2 text-sm">
      <Switch
        aria-label={`Publish to ${target.name}`}
        isSelected={target.enabled === true}
        onChange={enabled =>
          void attemptMutation(mutators.publishTargets.setEnabled({id: target.id, enabled}), async () => undefined)
        }
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-medium">{target.name}</span>
        <PublishStatus target={target} />
      </div>
      <RowActionsMenu label={`Actions for ${target.name}`}>
        <DropdownMenuItem
          onClick={() =>
            void editPublishTargetDialog.open(`edit-publish-target-${target.id}`, {
              projectId: target.projectId,
              targetId: target.id,
            })
          }
        >
          <HugeiconsIcon icon={Edit02Icon} />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={() => void deleteTarget()}>
          <HugeiconsIcon icon={Delete02Icon} />
          Delete
        </DropdownMenuItem>
      </RowActionsMenu>
    </li>
  )
}

function PublishStatus({target}: {target: PublishTarget}) {
  if (target.lastPublishError) {
    return <span className="text-destructive truncate text-xs">Failed: {target.lastPublishError}</span>
  }
  if (!target.lastPublishedAt) {
    return <span className="text-muted-foreground text-xs">Not published yet</span>
  }

  return (
    <span className="text-muted-foreground text-xs">
      Published <ShortDate value={target.lastPublishedAt} className="tabular-nums" />
    </span>
  )
}
