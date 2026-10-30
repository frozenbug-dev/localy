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
        render={
          <button
            type="button"
            aria-label={label}
            onClick={event => event.stopPropagation()}
            className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/30 inline-flex size-7 shrink-0 items-center justify-center rounded-sm transition-colors outline-none focus-visible:ring-2"
          >
            <HugeiconsIcon icon={MoreHorizontalCircle01Icon} strokeWidth={2} className="size-4" />
          </button>
        }
      />
      <DropdownMenuContent align="end">{children}</DropdownMenuContent>
    </DropdownMenu>
  )
}
