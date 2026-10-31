import type {IconSvgElement} from '@hugeicons/react'
import {HugeiconsIcon} from '@hugeicons/react'
import {Link, type LinkOptions} from '@tanstack/react-router'
import {cn} from 'tailwind-variants'

import {SidebarMenuButton, SidebarMenuItem} from '#/components/ui/sidebar.tsx'

interface SidebarNavItemProps {
  link: LinkOptions
  title: string
  icon?: IconSvgElement
  className?: string
}

export function SidebarNavItem({link, title, icon, className}: SidebarNavItemProps) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        render={props => <Link {...props} {...link} activeProps={{'data-active': true}} />}
        className={cn('font-medium', className)}
      >
        {icon && <HugeiconsIcon icon={icon} strokeWidth={2} className="size-4" />}
        {title}
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}
