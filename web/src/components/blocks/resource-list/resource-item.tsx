import {useEffect, useRef, type MouseEvent, type ReactNode} from 'react'
import {cn, tv} from 'tailwind-variants'

import {CheckboxIndicator} from '#/components/ui/checkbox'

import {useOptionalResourceList, useResourceList} from './resource-list-context'

const resourceItem = tv({
  base: [
    'group/resource flex h-14 shrink-0 cursor-default items-center gap-3 rounded-lg px-3 text-sm select-none',
    'transition-colors duration-100',
  ],
  variants: {
    isHighlighted: {true: 'bg-muted duration-0'},
    // A tint plus a 2px brand bar on the left edge, so selected rows stand out in long lists.
    isSelected: {true: 'bg-primary/[0.06] shadow-[inset_2px_0_0_var(--color-primary)]'},
  },
  compoundVariants: [{isHighlighted: true, isSelected: true, class: 'bg-primary/10'}],
})

interface ResourceItemProps {
  /** Omit for a static row (not selectable, no context menu), e.g. a built-in "Default" entry. */
  id?: string
  /** Click handler for static rows; selectable rows open through the list's `onActivate`. */
  onClick?: () => void
  className?: string
  children: ReactNode
}

/**
 * A 56px list row with a hover/keyboard highlight and a selection checkbox (shown on hover or
 * while anything is selected). Click opens, Alt/Option+click toggles, Shift+click selects a range.
 */
export function ResourceItem({id, onClick, className, children}: ResourceItemProps) {
  if (!id) {
    return (
      <StaticResourceItem onClick={onClick} className={className}>
        {children}
      </StaticResourceItem>
    )
  }

  return (
    <SelectableResourceItem id={id} className={className}>
      {children}
    </SelectableResourceItem>
  )
}

function StaticResourceItem({onClick, className, children}: Omit<ResourceItemProps, 'id'>) {
  const list = useOptionalResourceList()

  return (
    <div
      onClick={onClick}
      // Hovering a static row inside a list must not leave the previous row's hover highlight behind.
      onPointerMove={() => list?.selection.clearPointerHighlight()}
      className={resourceItem({className: cn('hover:bg-muted', className)})}
    >
      <span className="size-4 shrink-0" />
      {children}
    </div>
  )
}

function SelectableResourceItem({id, className, children}: {id: string; className?: string; children: ReactNode}) {
  const {selection, activate} = useResourceList()
  const rowRef = useRef<HTMLDivElement>(null)
  const isSelected = selection.isSelected(id)
  const isHighlighted = selection.highlightedId === id

  useEffect(() => {
    if (isHighlighted) rowRef.current?.scrollIntoView({block: 'nearest'})
  }, [isHighlighted])

  function onRowClick(event: MouseEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement
    if (isInsideNestedControl(target, event.currentTarget)) return

    if (event.altKey || target.closest('[data-resource-checkbox]')) return selection.toggle(id)
    if (event.shiftKey) return selection.selectRangeTo(id)

    selection.highlight(id)
    activate?.(id)
  }

  return (
    <div
      ref={rowRef}
      id={resourceItemDomId(id)}
      role="option"
      aria-selected={isSelected}
      data-resource-id={id}
      data-selected={isSelected || undefined}
      onClick={onRowClick}
      onPointerMove={() => !isHighlighted && selection.highlight(id)}
      className={resourceItem({isHighlighted, isSelected, className})}
    >
      <span
        data-resource-checkbox
        className="flex h-full items-center opacity-0 transition-opacity group-hover/resource:opacity-100 group-data-selected/resource:opacity-100 group-data-[selecting]/resource-list:opacity-100"
      >
        <CheckboxIndicator isSelected={isSelected} />
      </span>
      {children}
    </div>
  )
}

interface ResourceItemNameProps {
  title: ReactNode
  description?: ReactNode
  className?: string
}

export function ResourceItemName({title, description, className}: ResourceItemNameProps) {
  return (
    <div className={cn('flex min-w-0 flex-1 flex-col', className)}>
      <span className="truncate text-sm font-medium">{title}</span>
      {description && <span className="text-muted-foreground truncate text-xs">{description}</span>}
    </div>
  )
}

/** Right-aligned metadata (status, avatars, dates). */
export function ResourceItemEnd({className, children}: {className?: string; children: ReactNode}) {
  return (
    <div
      className={cn('text-muted-foreground ml-auto flex shrink-0 items-center gap-4 text-xs tabular-nums', className)}
    >
      {children}
    </div>
  )
}

export function resourceItemDomId(id: string) {
  return `resource-${id}`
}

/** Clicks on buttons, links or inputs inside a row belong to that control, not to row selection. */
function isInsideNestedControl(target: HTMLElement, row: HTMLElement) {
  const control = target.closest('button, a, input, textarea, select, [role="button"], [role="combobox"]')
  return Boolean(control && control !== row && row.contains(control))
}
