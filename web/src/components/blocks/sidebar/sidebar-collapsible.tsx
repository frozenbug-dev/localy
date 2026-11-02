import {ArrowDown01Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import type {ReactNode} from 'react'
import {cn} from 'tailwind-variants'

import {Collapsible, CollapsibleContent, CollapsibleTrigger} from '#/components/ui/collapsible.tsx'
import {SidebarMenu, SidebarMenuButton, SidebarMenuItem} from '#/components/ui/sidebar.tsx'

interface SidebarCollapsibleProps {
  title: string
  defaultOpen?: boolean
  /** Makes the collapsible controlled; pair with `onOpenChange`. */
  open?: boolean
  leading?: ReactNode
  onOpenChange?: (open: boolean) => void
  className?: string
  children: ReactNode
}

export function SidebarCollapsible({
  title,
  defaultOpen,
  open,
  leading,
  onOpenChange,
  className,
  children,
}: SidebarCollapsibleProps) {
  return (
    <Collapsible defaultOpen={defaultOpen} open={open} onOpenChange={onOpenChange}>
      <SidebarMenu>
        <SidebarMenuItem>
          <CollapsibleTrigger
            render={props => <SidebarMenuButton {...props} className={cn('font-medium', className)} />}
          >
            {leading}
            {title}
            <HugeiconsIcon
              icon={ArrowDown01Icon}
              size={8}
              strokeWidth={2}
              className="text-muted-foreground/70 shrink-0 -rotate-90 transition-transform duration-150 group-data-panel-open/menu-button:rotate-0"
            />
          </CollapsibleTrigger>
        </SidebarMenuItem>
      </SidebarMenu>
      <CollapsibleContent>{children}</CollapsibleContent>
    </Collapsible>
  )
}
