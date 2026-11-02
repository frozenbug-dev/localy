import {Delete02Icon, Edit02Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import type {RowKey} from '@rocicorp/zero-virtual/react'
import type {TranslationKey} from 'server/zero/schema'

import {RowActionsMenu} from '#/components/blocks/row-actions-menu'
import {confirmDialog} from '#/components/shared/confirm-dialog'
import {Badge} from '#/components/ui/badge'
import {DropdownMenuItem} from '#/components/ui/dropdown-menu'
import {useZero} from '#/lib/zero/use-zero'

import {useCurrentProject} from '../projects/current-project'
import {keyDialog} from './key-dialog'
import {gridCellAttributes} from './use-grid-keyboard-navigation'

export function KeyCell({translationKey, rowKey}: {translationKey: TranslationKey; rowKey: RowKey}) {
  const {can} = useCurrentProject()

  return (
    <div
      {...gridCellAttributes(rowKey, 0)}
      className="bg-background group/key focus-visible:ring-ring/60 sticky left-0 z-10 flex min-w-0 items-start gap-2 px-3 py-2 shadow-[1px_0_0_var(--color-border)] outline-none focus-visible:ring-2 focus-visible:ring-inset"
    >
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="text-foreground truncate font-mono text-xs" title={translationKey.name}>
            {translationKey.name}
          </span>
          {translationKey.namespace && (
            <Badge variant="secondary" className="text-muted-foreground h-4 px-1 text-[10px]">
              {translationKey.namespace.name}
            </Badge>
          )}
        </div>
        {translationKey.description && (
          <p className="text-muted-foreground line-clamp-2 text-xs">{translationKey.description}</p>
        )}
      </div>
      {can('maintainer') && <KeyActions translationKey={translationKey} />}
    </div>
  )
}

function KeyActions({translationKey}: {translationKey: TranslationKey}) {
  const {mutators, attemptMutation} = useZero()

  async function deleteKey() {
    const result = await confirmDialog.open(`delete-key-${translationKey.id}`, {
      title: 'Delete key',
      description: `Delete ${translationKey.name} and all of its translations?`,
      confirmLabel: 'Delete',
      variant: 'destructive',
    })
    if (result !== 'confirmed') return

    await attemptMutation(mutators.translationKeys.delete({id: translationKey.id}), async () => undefined)
  }

  return (
    <div className="opacity-0 group-focus-within/key:opacity-100 group-hover/key:opacity-100">
      <RowActionsMenu label={`Actions for ${translationKey.name}`}>
        <DropdownMenuItem onClick={() => void keyDialog.open(`edit-key-${translationKey.id}`, {translationKey})}>
          <HugeiconsIcon icon={Edit02Icon} />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={() => void deleteKey()}>
          <HugeiconsIcon icon={Delete02Icon} />
          Delete
        </DropdownMenuItem>
      </RowActionsMenu>
    </div>
  )
}
