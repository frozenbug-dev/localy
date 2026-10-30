import {useMemo, useRef, useState, type MouseEvent, type ReactNode} from 'react'
import {cn} from 'tailwind-variants'

import {ContextMenu, ContextMenuContent, ContextMenuTrigger} from '#/components/ui/context-menu'

import {ResourceActionBar} from './resource-action-bar'
import {ResourceActionMenuItems, type ResourceAction} from './resource-actions'
import {resourceItemDomId} from './resource-item'
import {ResourceListContext} from './resource-list-context'
import {useResourceListHotkeys} from './use-resource-list-hotkeys'
import {useResourceSelection} from './use-resource-selection'

interface ResourceListProps<Item> {
  label: string
  items: readonly Item[]
  getId: (item: Item) => string
  /** Render a `<ResourceItem id={getId(item)}>` for each item. */
  renderItem: (item: Item) => ReactNode
  actions?: ResourceAction<Item>[]
  onActivate?: (item: Item) => void
  /** Static rows rendered before the items (not selectable). */
  leadingRows?: ReactNode
  /** Rendered after the items, inside the scroll area. */
  footer?: ReactNode
  empty?: ReactNode
  className?: string
}

/**
 * Selectable list of `ResourceItem` rows with keyboard navigation, bulk selection and a
 * right-click menu whose actions apply to every selected item.
 */
export function ResourceList<Item>({
  label,
  items,
  getId,
  renderItem,
  actions = [],
  onActivate,
  leadingRows,
  footer,
  empty,
  className,
}: ResourceListProps<Item>) {
  const itemIds = useMemo(() => items.map(getId), [items, getId])
  const itemsById = useMemo(() => new Map(items.map(item => [getId(item), item])), [items, getId])
  const selection = useResourceSelection(itemIds)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [contextMenuTargetIds, setContextMenuTargetIds] = useState<string[]>([])
  const listRef = useRef<HTMLDivElement>(null)

  const activate = onActivate && ((id: string) => itemsById.has(id) && onActivate(itemsById.get(id)!))
  const highlightedId = selection.highlightedId
  useResourceListHotkeys({
    selection,
    activateHighlighted: activate && highlightedId ? () => activate(highlightedId) : undefined,
    listRef,
    enabled: !isMenuOpen,
  })

  const selectedItems = itemIds.filter(id => selection.isSelected(id)).map(id => itemsById.get(id)!)
  const contextMenuItems = contextMenuTargetIds.filter(id => itemsById.has(id)).map(id => itemsById.get(id)!)

  function onContextMenu(event: MouseEvent<HTMLElement>) {
    const id = rowIdUnderPointer(event)
    if (!id) return preventContextMenu(event)

    setContextMenuTargetIds(selection.isSelected(id) ? [...selection.selectedIds] : [id])
  }
  const isEmpty = items.length === 0 && !leadingRows

  const rows = (
    <div
      ref={listRef}
      role="listbox"
      aria-label={label}
      aria-multiselectable
      aria-activedescendant={highlightedId ? resourceItemDomId(highlightedId) : undefined}
      tabIndex={0}
      data-selecting={selection.selectedIds.size > 0 || undefined}
      onContextMenu={onContextMenu}
      onPointerLeave={() => !isMenuOpen && selection.clearPointerHighlight()}
      className={cn('group/resource-list flex flex-col gap-0.5 p-2 outline-none', className)}
    >
      {leadingRows}
      {items.map(item => renderItem(item))}
      {isEmpty && empty}
    </div>
  )

  return (
    <ResourceListContext.Provider value={{selection, activate}}>
      {/* The list scrolls on its own so the action bar can float over the bottom of its area. */}
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 overflow-auto pb-24">
          {actions.length > 0 ? (
            <ContextMenu onOpenChange={setIsMenuOpen}>
              <ContextMenuTrigger render={rows} />
              <ContextMenuContent>
                <ResourceActionMenuItems actions={actions} items={contextMenuItems} />
              </ContextMenuContent>
            </ContextMenu>
          ) : (
            rows
          )}
          {footer}
        </div>
        <ResourceActionBar
          selection={selection}
          itemCount={items.length}
          selectedItems={selectedItems}
          actions={actions}
          onMenuOpenChange={setIsMenuOpen}
        />
      </div>
    </ResourceListContext.Provider>
  )
}

/**
 * The context menu never changes the selection: on a selected row it acts on the whole selection,
 * on any other row it acts on that row alone.
 */
function rowIdUnderPointer(event: MouseEvent<HTMLElement>) {
  return (event.target as HTMLElement).closest<HTMLElement>('[data-resource-id]')?.dataset.resourceId
}

/** Right-clicking empty space in the list opens nothing. */
function preventContextMenu(event: MouseEvent<HTMLElement>) {
  ;(event as MouseEvent<HTMLElement> & {preventBaseUIHandler?: () => void}).preventBaseUIHandler?.()
}
