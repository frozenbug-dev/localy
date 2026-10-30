import {ArrowDown01Icon, Cancel01Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {formatForDisplay} from '@tanstack/react-hotkeys'
import {AnimatePresence, motion, useReducedMotion} from 'motion/react'

import {Button} from '#/components/ui/button'
import {DropdownMenu, DropdownMenuContent, DropdownMenuTrigger} from '#/components/ui/dropdown-menu'

import {Hint} from '../hint'
import {ResourceActionMenuItems, type ResourceAction} from './resource-actions'
import type {ResourceSelection} from './use-resource-selection'

interface ResourceActionBarProps<Item> {
  selection: ResourceSelection
  itemCount: number
  selectedItems: Item[]
  actions: ResourceAction<Item>[]
  onMenuOpenChange: (isOpen: boolean) => void
}

/** Floats at the bottom of the list's area while anything is selected. */
export function ResourceActionBar<Item>(props: ResourceActionBarProps<Item>) {
  const prefersReducedMotion = useReducedMotion()
  const hidden = {opacity: 0, y: prefersReducedMotion ? 0 : 16}

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-6 z-30 flex justify-center">
      <AnimatePresence>
        {props.selection.selectedIds.size > 0 && (
          <motion.div
            role="toolbar"
            aria-label="Selection actions"
            initial={hidden}
            animate={{opacity: 1, y: 0}}
            exit={hidden}
            transition={prefersReducedMotion ? {duration: 0} : {type: 'spring', bounce: 0, duration: 0.25}}
            className="bg-popover text-popover-foreground ring-foreground/10 pointer-events-auto flex items-center gap-1 rounded-xl p-1.5 text-sm shadow-lg ring-1"
          >
            <ActionBarContent {...props} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function ActionBarContent<Item>({
  selection,
  itemCount,
  selectedItems,
  actions,
  onMenuOpenChange,
}: ResourceActionBarProps<Item>) {
  const isAllSelected = selection.selectedIds.size === itemCount

  return (
    <>
      <span className="bg-muted flex h-7 items-center gap-1 rounded-lg pr-1 pl-2.5 font-medium tabular-nums">
        {selection.selectedIds.size} selected
        <Hint label="Clear selection · Esc">
          <Button variant="ghost" size="icon-xs" aria-label="Clear selection" onPress={selection.clear}>
            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
          </Button>
        </Hint>
      </span>

      <Hint label={formatForDisplay('Mod+A')}>
        <Button variant="ghost" size="sm" isDisabled={isAllSelected} onPress={selection.selectAll}>
          Select all
        </Button>
      </Hint>

      {actions.length > 0 && (
        <DropdownMenu onOpenChange={onMenuOpenChange}>
          <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
            Actions
            <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} />
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="end" sideOffset={8} className="w-auto min-w-44">
            <ResourceActionMenuItems actions={actions} items={selectedItems} showSelectionCount={false} />
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </>
  )
}
