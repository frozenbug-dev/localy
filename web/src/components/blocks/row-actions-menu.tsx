import {MoreHorizontalCircle01Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import type {ReactNode} from 'react'

import {DropdownMenu, DropdownMenuContent, DropdownMenuTrigger} from '#/components/ui/dropdown-menu'

interface RowActionsMenuProps {
  label: string
  children: ReactNode
}

/** The trailing "…" menu used on list and table rows. Pass `DropdownMenuItem`s as children. */
export function RowActionsMenu({label, children}: RowActionsMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={label}
        className="text-muted-foreground data-hovered:bg-muted data-hovered:text-foreground data-focus-visible:ring-ring/30 inline-flex size-7 shrink-0 items-center justify-center rounded-sm transition-colors outline-none data-focus-visible:ring-2"
      >
        <HugeiconsIcon icon={MoreHorizontalCircle01Icon} strokeWidth={2} className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">{children}</DropdownMenuContent>
    </DropdownMenu>
  )
}
