import type {IconSvgElement} from '@hugeicons/react'
import {HugeiconsIcon} from '@hugeicons/react'
import type {ReactNode} from 'react'

import {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '#/components/ui/dropdown-menu'

/**
 * A context-menu action. It always receives every selected item, so the same definition works for
 * one row or a bulk selection. Use `isAvailable` to hide it (e.g. rename only for a single item),
 * and `actions` instead of `onSelect` to render a submenu.
 */
export interface ResourceAction<Item> {
  key: string
  label: string | ((items: Item[]) => string)
  icon?: IconSvgElement
  variant?: 'default' | 'destructive'
  isAvailable?: (items: Item[]) => boolean
  onSelect?: (items: Item[]) => void | Promise<void>
  actions?: ResourceAction<Item>[]
}

interface ResourceActionMenuItemsProps<Item> {
  actions: ResourceAction<Item>[]
  items: Item[]
  /** Head the menu with "N selected" (off where the count is already visible). */
  showSelectionCount?: boolean
}

export function ResourceActionMenuItems<Item>({
  actions,
  items,
  showSelectionCount = true,
}: ResourceActionMenuItemsProps<Item>) {
  const availableActions = availableFor(actions, items)

  return (
    <>
      {showSelectionCount && items.length > 1 && (
        <>
          <MenuNote>{items.length} selected</MenuNote>
          <DropdownMenuSeparator />
        </>
      )}
      {availableActions.length === 0 && <MenuNote>No actions available</MenuNote>}
      {availableActions.map(action => (
        <ResourceActionMenuItem key={action.key} action={action} items={items} />
      ))}
    </>
  )
}

function ResourceActionMenuItem<Item>({action, items}: {action: ResourceAction<Item>; items: Item[]}) {
  const content = (
    <>
      {action.icon && <HugeiconsIcon icon={action.icon} strokeWidth={2} />}
      {typeof action.label === 'function' ? action.label(items) : action.label}
    </>
  )

  if (action.actions) {
    return (
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>{content}</DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          {availableFor(action.actions, items).map(subAction => (
            <ResourceActionMenuItem key={subAction.key} action={subAction} items={items} />
          ))}
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    )
  }

  return (
    <DropdownMenuItem variant={action.variant} onClick={() => void action.onSelect?.(items)}>
      {content}
    </DropdownMenuItem>
  )
}

/** Base-ui only allows group labels inside a group, so standalone notes get one of their own. */
function MenuNote({children}: {children: ReactNode}) {
  return (
    <DropdownMenuGroup>
      <DropdownMenuLabel>{children}</DropdownMenuLabel>
    </DropdownMenuGroup>
  )
}

function availableFor<Item>(actions: ResourceAction<Item>[], items: Item[]) {
  return actions.filter(action => action.isAvailable?.(items) ?? true)
}
