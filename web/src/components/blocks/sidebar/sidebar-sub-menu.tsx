import type {IconSvgElement} from '@hugeicons/react'
import {HugeiconsIcon} from '@hugeicons/react'
import {Link, type LinkOptions} from '@tanstack/react-router'

import {SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem} from '#/components/ui/sidebar.tsx'

export interface SidebarSubMenuItem {
  key: string
  title: string
  link: LinkOptions
  icon?: IconSvgElement
}

interface SidebarSubMenuProps {
  items: SidebarSubMenuItem[]
  className?: string
}

export function SidebarSubMenu({items, className}: SidebarSubMenuProps) {
  return (
    <SidebarMenuSub className={className}>
      {items.map(item => (
        <SidebarMenuSubItem key={item.key}>
          <SidebarMenuSubButton
            render={props => <Link {...props} {...item.link} activeProps={{'data-active': true}} />}
          >
            {item.icon && <HugeiconsIcon icon={item.icon} size={12} strokeWidth={2} />}
            {item.title}
          </SidebarMenuSubButton>
        </SidebarMenuSubItem>
      ))}
    </SidebarMenuSub>
  )
}
