import type {IconSvgElement} from '@hugeicons/react'
import {HugeiconsIcon} from '@hugeicons/react'
import {Link} from '@tanstack/react-router'
import {cn} from 'tailwind-variants'

import {SidebarMenuButton, SidebarMenuItem} from '#/components/ui/sidebar.tsx'

interface SidebarNavItemProps {
  to: string
  title: string
  icon?: IconSvgElement
  isActive?: boolean
  className?: string
}

export function SidebarNavItem({to, title, icon, isActive, className}: SidebarNavItemProps) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton render={<Link to={to} />} isActive={isActive} className={cn('font-medium', className)}>
        {icon && <HugeiconsIcon icon={icon} strokeWidth={2} className="size-4" />}
        {title}
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}
