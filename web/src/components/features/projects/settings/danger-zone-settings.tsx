import {useNavigate, useParams} from '@tanstack/react-router'

import {SettingsCard} from '#/components/layout/settings-card'
import {confirmDialog} from '#/components/shared/confirm-dialog'
import {Button} from '#/components/ui/button'
import {useIsWorkspaceAdmin} from '#/lib/auth/use-is-workspace-admin'
import {useZero} from '#/lib/zero/use-zero'

import {useCurrentProject} from '../current-project'

export function DangerZoneSettings() {
  const {project} = useCurrentProject()
  const {workspace} = useParams({from: '/$workspace'})
  const navigate = useNavigate()
  const isWorkspaceAdmin = useIsWorkspaceAdmin()
  const {mutators, attemptMutation} = useZero()

  async function deleteProject() {
    const result = await confirmDialog.open('delete-project', {
      title: `Delete ${project.name}`,
      description: 'This permanently deletes the project with all of its languages, namespaces, keys and translations.',
      confirmLabel: 'Delete project',
      variant: 'destructive',
    })
    if (result !== 'confirmed') return

    const deleted = await attemptMutation(mutators.projects.delete({id: project.id}), async () => true)
    if (deleted) await navigate({to: '/$workspace', params: {workspace}})
  }

  return (
    <SettingsCard
      title="Danger zone"
      description="Deleting the project removes every language, namespace, key and translation in it. This can't be undone."
      variant="destructive"
    >
      <div className="flex items-center justify-between gap-4">
        <p className="text-muted-foreground text-sm">
          {isWorkspaceAdmin
            ? 'Delete this project for everyone.'
            : 'Only workspace owners and admins can delete projects.'}
        </p>
        <Button variant="destructive" size="sm" isDisabled={!isWorkspaceAdmin} onPress={() => void deleteProject()}>
          Delete project
        </Button>
      </div>
    </SettingsCard>
  )
}
