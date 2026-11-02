import type {IconSvgElement} from '@hugeicons/react'
import {HugeiconsIcon} from '@hugeicons/react'
import {Link, type LinkOptions} from '@tanstack/react-router'
import type {ReactNode} from 'react'
import {cn} from 'tailwind-variants'

import {SidebarMenuButton, SidebarMenuItem} from '#/components/ui/sidebar.tsx'

interface SidebarNavItemProps {
  link: LinkOptions
  title: string
  icon?: IconSvgElement
  /** Shown at the right edge of the item, e.g. a status dot. */
  end?: ReactNode
  className?: string
}

export function SidebarNavItem({link, title, icon, end, className}: SidebarNavItemProps) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        render={props => <Link {...props} {...link} activeProps={{'data-active': true}} />}
        className={cn('font-medium', className)}
      >
        {icon && <HugeiconsIcon icon={icon} strokeWidth={2} className="size-4" />}
        {title}
        {end && <span className="ml-auto flex items-center">{end}</span>}
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}
