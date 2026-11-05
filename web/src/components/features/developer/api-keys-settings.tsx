import {Add01Icon, Delete02Icon, Key01Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {toast} from 'sonner'

import {EmptyState} from '#/components/blocks/empty-state'
import {RowActionsMenu} from '#/components/blocks/row-actions-menu'
import {ShortDate} from '#/components/blocks/short-date'
import {SettingsCard} from '#/components/layout/settings-card'
import {confirmDialog} from '#/components/shared/confirm-dialog'
import {Button} from '#/components/ui/button'
import {DropdownMenuItem} from '#/components/ui/dropdown-menu'
import {Spinner} from '#/components/ui/spinner'
import {useProjectApiKeys, useRevokeApiKey, type ProjectApiKey} from '#/lib/api/api-keys'

import {useCurrentProject} from '../projects/current-project'
import {createApiKeyDialog} from './create-api-key-dialog'

export function ApiKeysSettings() {
  const {project} = useCurrentProject()
  const {apiKeys, isLoading} = useProjectApiKeys(project.id)

  function openCreateDialog() {
    void createApiKeyDialog.open('create-api-key', {projectId: project.id, projectName: project.name})
  }

  return (
    <SettingsCard
      title="API keys"
      description="Your personal keys for this project. Other members create their own."
      footer={
        <Button onPress={openCreateDialog}>
          <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
          New API key
        </Button>
      }
    >
      {isLoading || !apiKeys ? (
        <div className="flex justify-center py-8">
          <Spinner className="size-5" />
        </div>
      ) : apiKeys.length === 0 ? (
        <EmptyState icon={Key01Icon} title="No API keys yet" description="Create one to connect the Tolgee SDK." />
      ) : (
        <ul className="divide-y rounded-lg border">
          {apiKeys.map(apiKey => (
            <ApiKeyRow key={apiKey.id} apiKey={apiKey} />
          ))}
        </ul>
      )}

      <createApiKeyDialog.Viewport />
    </SettingsCard>
  )
}

function ApiKeyRow({apiKey}: {apiKey: ProjectApiKey}) {
  const {revokeApiKey} = useRevokeApiKey()
  const name = apiKey.name ?? 'Unnamed key'

  async function revoke() {
    const result = await confirmDialog.open(`revoke-api-key-${apiKey.id}`, {
      title: `Revoke ${name}`,
      description: 'Apps using this key lose access right away. This cannot be undone.',
      confirmLabel: 'Revoke',
      variant: 'destructive',
    })
    if (result !== 'confirmed') return

    revokeApiKey(apiKey.id, {
      onSuccess: () => toast.success(`Revoked ${name}`),
      onError: error => toast.error(error.message),
    })
  }

  return (
    <li className="flex items-center gap-3 px-3 py-2 text-sm">
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-medium">{name}</span>
        <span className="text-muted-foreground truncate text-xs">
          <code>{apiKey.start}…</code> · Created <ShortDate value={apiKey.createdAt} className="tabular-nums" />
          {apiKey.lastRequest && (
            <>
              {' '}
              · Last used <ShortDate value={apiKey.lastRequest} className="tabular-nums" />
            </>
          )}
        </span>
      </div>
      <RowActionsMenu label={`Actions for ${name}`}>
        <DropdownMenuItem variant="destructive" onClick={() => void revoke()}>
          <HugeiconsIcon icon={Delete02Icon} />
          Revoke
        </DropdownMenuItem>
      </RowActionsMenu>
    </li>
  )
}
