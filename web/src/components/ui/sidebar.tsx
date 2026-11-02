'use client'

import {SidebarLeftIcon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {motion} from 'motion/react'
import * as React from 'react'
import {composeRenderProps} from 'react-aria-components'
import {tv, type VariantProps} from 'tailwind-variants'

import {Button} from '#/components/ui/button.tsx'
import {Input} from '#/components/ui/input.tsx'
import {renderElement, type PolymorphicProps} from '#/components/ui/render-element.ts'
import {Separator} from '#/components/ui/separator.tsx'
import {Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle} from '#/components/ui/sheet.tsx'
import {Skeleton} from '#/components/ui/skeleton.tsx'
import {Tooltip, TooltipContent, TooltipTrigger} from '#/components/ui/tooltip.tsx'
import {useIsMobile} from '#/hooks/use-mobile.ts'

const SIDEBAR_COOKIE_NAME = 'sidebar_state'
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
const SIDEBAR_WIDTH = '16rem'
const SIDEBAR_WIDTH_MOBILE = '18rem'
const SIDEBAR_WIDTH_ICON = '3rem'
const SIDEBAR_KEYBOARD_SHORTCUT = 'b'

const sidebarStyles = tv({
  slots: {
    wrapper: ['group/sidebar-wrapper flex h-svh w-full', 'has-data-[variant=inset]:bg-sidebar'],
    static: ['flex h-full w-(--sidebar-width) flex-col', 'bg-sidebar text-sidebar-foreground'],
    mobileSheet: 'bg-sidebar text-sidebar-foreground w-(--sidebar-width) p-0',
    mobileInner: 'flex h-full w-full flex-col',
    root: 'group peer text-sidebar-foreground hidden md:block',
    gap: ['relative bg-transparent', 'group-data-[side=right]:rotate-180'],
    container: [
      'fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width)',
      'md:flex',
      'data-[side=left]:left-0',
      'data-[side=right]:right-0',
    ],
    inner: [
      'bg-sidebar flex size-full flex-col',
      'group-data-[variant=floating]:rounded-lg',
      'group-data-[variant=floating]:shadow-sm',
      'group-data-[variant=floating]:ring-1',
      'group-data-[variant=floating]:ring-sidebar-border',
    ],
    rail: [
      'absolute inset-y-0 z-20 hidden w-4 transition-all ease-linear',
      'group-data-[side=left]:-right-4 group-data-[side=right]:left-0',
      'after:absolute after:inset-y-0 after:inset-s-1/2 after:w-0.5',
      'hover:after:bg-sidebar-border sm:flex ltr:-translate-x-1/2 rtl:-translate-x-1/2',
      'in-data-[side=left]:cursor-w-resize',
      'in-data-[side=right]:cursor-e-resize',
      '[[data-side=left][data-state=collapsed]_&]:cursor-e-resize',
      '[[data-side=right][data-state=collapsed]_&]:cursor-w-resize',
      'group-data-[collapsible=offcanvas]:translate-x-0',
      'group-data-[collapsible=offcanvas]:after:left-full',
      'hover:group-data-[collapsible=offcanvas]:bg-sidebar',
      '[[data-side=left][data-collapsible=offcanvas]_&]:-right-2',
      '[[data-side=right][data-collapsible=offcanvas]_&]:-left-2',
    ],
    inset: [
      'bg-background border-border relative flex w-full min-w-0 flex-1 flex-col border',
      'md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0',
      'md:peer-data-[variant=inset]:overflow-hidden md:peer-data-[variant=inset]:rounded-xl',
      'md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2',
    ],
    input: 'border-input bg-muted/20 dark:bg-muted/30 h-8 w-full',
    header: 'flex flex-col gap-2 p-2',
    footer: 'flex flex-col gap-2 p-2',
    separator: 'bg-sidebar-border mx-2 w-auto',
    content: [
      'no-scrollbar flex min-h-0 flex-1 flex-col gap-0 overflow-auto',
      'group-data-[collapsible=icon]:overflow-hidden',
    ],
    group: 'relative flex w-full min-w-0 flex-col px-2 py-1',
    groupLabel: [
      'flex h-6 shrink-0 items-center rounded-md px-2 text-[11px] font-medium',
      'text-muted-foreground ring-sidebar-ring outline-hidden',
      'transition-[margin,opacity] duration-200 ease-linear',
      'group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0',
      'focus-visible:ring-2',
      '[&>svg]:size-4 [&>svg]:shrink-0',
    ],
    groupAction: [
      // Centered on the 24px group label below the group's 4px top padding; 28px tap target.
      'absolute top-0.5 right-2.5 flex size-7 items-center justify-center',
      'text-sidebar-foreground ring-sidebar-ring rounded-md p-0 outline-hidden',
      'transition-colors group-data-[collapsible=icon]:hidden',
      'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
      'focus-visible:ring-2',
      '[&>svg]:size-4 [&>svg]:shrink-0',
    ],
    groupContent: 'w-full text-xs',
    menu: 'flex w-full min-w-0 flex-col gap-px',
    menuItem: 'group/menu-item relative',
    menuAction: [
      'absolute top-1.5 right-1 flex aspect-square w-5 items-center justify-center',
      'text-sidebar-foreground rounded-[calc(var(--radius-sm)-2px)] p-0',
      'ring-sidebar-ring outline-hidden transition-transform',
      'group-data-[collapsible=icon]:hidden',
      'peer-hover/menu-button:text-sidebar-accent-foreground',
      'after:absolute after:-inset-2',
      'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
      'focus-visible:ring-2 md:after:hidden',
      '[&>svg]:size-4 [&>svg]:shrink-0',
    ],
    menuBadge: [
      'pointer-events-none absolute right-1 flex h-5 min-w-5 items-center justify-center',
      'rounded-[calc(var(--radius-sm)-2px)] px-1 text-xs font-medium',
      'text-sidebar-foreground tabular-nums select-none',
      'group-data-[collapsible=icon]:hidden',
      'peer-hover/menu-button:text-sidebar-accent-foreground',
      'peer-data-active/menu-button:text-sidebar-accent-foreground',
    ],
    menuSkeleton: 'flex h-8 items-center gap-2 rounded-md px-2',
    menuSkeletonIcon: 'size-4 rounded-md',
    menuSkeletonText: 'h-4 max-w-(--skeleton-width) flex-1',
    menuSub: [
      'ml-0 flex min-w-0 translate-x-px flex-col',
      'border-sidebar-border py-0.5',
      'group-data-[collapsible=icon]:hidden',
    ],
    menuSubItem: 'group/menu-sub-item relative',
    menuSubButton: [
      'flex h-7 min-w-0 -translate-x-px items-center gap-2 overflow-hidden',
      'text-sidebar-foreground rounded-md px-2 text-xs font-medium',
      'ring-sidebar-ring outline-hidden group-data-[collapsible=icon]:hidden',
      'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
      'focus-visible:ring-2',
      'active:bg-sidebar-accent active:text-sidebar-accent-foreground',
      'disabled:pointer-events-none disabled:opacity-50',
      'aria-disabled:pointer-events-none aria-disabled:opacity-50',
      'data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground',
      '[&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0',
      '[&>svg]:text-sidebar-accent-foreground',
    ],
  },
  variants: {
    variant: {
      sidebar: {
        gap: 'group-data-[collapsible=icon]:w-(--sidebar-width-icon)',
        container: [
          'group-data-[collapsible=icon]:w-(--sidebar-width-icon)',
          'group-data-[side=left]:border-r',
          'group-data-[side=right]:border-l',
        ],
      },
      floating: {},
      inset: {},
    },
    showOnHover: {
      true: {
        menuAction: [
          'group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100',
          'peer-data-active/menu-button:text-sidebar-accent-foreground',
          'aria-expanded:opacity-100 md:opacity-0',
        ],
      },
    },
  },
  compoundVariants: [
    {
      variant: ['floating', 'inset'],
      class: {
        gap: 'group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]',
        container: ['p-2', 'group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]'],
      },
    },
  ],
  defaultVariants: {
    variant: 'sidebar',
  },
})

type SidebarContextProps = {
  state: 'expanded' | 'collapsed'
  open: boolean
  setOpen: (open: boolean) => void
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  toggleSidebar: () => void
}

const SidebarContext = React.createContext<SidebarContextProps | null>(null)

function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider.')
  }

  return context
}

function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<'div'> & {
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const isMobile = useIsMobile()
  const [openMobile, setOpenMobile] = React.useState(false)

  const [_open, _setOpen] = React.useState(defaultOpen)
  const open = openProp ?? _open
  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const openState = typeof value === 'function' ? value(open) : value
      if (setOpenProp) {
        setOpenProp(openState)
      } else {
        _setOpen(openState)
      }

      document.cookie = `${SIDEBAR_COOKIE_NAME}=${openState}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`
    },
    [setOpenProp, open]
  )

  const toggleSidebar = React.useCallback(() => {
    return isMobile ? setOpenMobile(open => !open) : setOpen(open => !open)
  }, [isMobile, setOpen, setOpenMobile])

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === SIDEBAR_KEYBOARD_SHORTCUT && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        toggleSidebar()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [toggleSidebar])

  const state = open ? 'expanded' : 'collapsed'
  const {wrapper} = sidebarStyles()

  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
    }),
    [state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar]
  )

  return (
    <SidebarContext.Provider value={contextValue}>
      <div
        data-slot="sidebar-wrapper"
        style={
          {
            '--sidebar-width': SIDEBAR_WIDTH,
            '--sidebar-width-icon': SIDEBAR_WIDTH_ICON,
            ...style,
          } as React.CSSProperties
        }
        className={wrapper({className})}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  )
}

function Sidebar({
  side = 'left',
  variant = 'sidebar',
  collapsible = 'offcanvas',
  className,
  children,
  dir,
  ...props
}: React.ComponentProps<'div'> & {
  side?: 'left' | 'right'
  variant?: 'sidebar' | 'floating' | 'inset'
  collapsible?: 'offcanvas' | 'icon' | 'none'
}) {
  const {isMobile, state, openMobile, setOpenMobile} = useSidebar()
  const styles = sidebarStyles({variant})

  if (collapsible === 'none') {
    return (
      <div data-slot="sidebar" className={styles.static({className})} {...props}>
        {children}
      </div>
    )
  }

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          dir={dir}
          data-sidebar="sidebar"
          data-slot="sidebar"
          data-mobile="true"
          showCloseButton={false}
          className={styles.mobileSheet()}
          style={
            {
              '--sidebar-width': SIDEBAR_WIDTH_MOBILE,
            } as React.CSSProperties
          }
          side={side}
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Sidebar</SheetTitle>
            <SheetDescription>Displays the mobile sidebar.</SheetDescription>
          </SheetHeader>
          <div className={styles.mobileInner()}>{children}</div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <div
      className={styles.root()}
      data-state={state}
      data-collapsible={state === 'collapsed' ? collapsible : ''}
      data-variant={variant}
      data-side={side}
      data-slot="sidebar"
    >
      <motion.div
        data-slot="sidebar-gap"
        className={styles.gap()}
        animate={{width: state === 'collapsed' ? 0 : SIDEBAR_WIDTH}}
        transition={{type: 'spring', stiffness: 300, damping: 30}}
      />
      <motion.div
        data-slot="sidebar-container"
        data-side={side}
        className={styles.container({className})}
        animate={{x: state === 'collapsed' ? (side === 'left' ? `-${SIDEBAR_WIDTH}` : SIDEBAR_WIDTH) : 0}}
        transition={{type: 'spring', stiffness: 300, damping: 30}}
      >
        <div data-sidebar="sidebar" data-slot="sidebar-inner" className={styles.inner()} {...props}>
          {children}
        </div>
      </motion.div>
    </div>
  )
}

function SidebarTrigger({className, onClick, ...props}: React.ComponentProps<typeof Button>) {
  const {toggleSidebar} = useSidebar()

  return (
    <Button
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-sm"
      className={className}
      onClick={event => {
        onClick?.(event)
        toggleSidebar()
      }}
      {...props}
    >
      <HugeiconsIcon icon={SidebarLeftIcon} strokeWidth={2} />
      <span className="sr-only">Toggle Sidebar</span>
    </Button>
  )
}

function SidebarRail({className, ...props}: React.ComponentProps<'button'>) {
  const {toggleSidebar} = useSidebar()

  return (
    <button
      data-sidebar="rail"
      data-slot="sidebar-rail"
      aria-label="Toggle Sidebar"
      tabIndex={-1}
      onClick={toggleSidebar}
      title="Toggle Sidebar"
      className={sidebarStyles().rail({className})}
      {...props}
    />
  )
}

function SidebarInset({className, ...props}: React.ComponentProps<'main'>) {
  return <main data-slot="sidebar-inset" className={sidebarStyles().inset({className})} {...props} />
}

function SidebarInput({className, ...props}: React.ComponentProps<typeof Input>) {
  return (
    <Input
      data-slot="sidebar-input"
      data-sidebar="input"
      className={composeRenderProps(className, className => sidebarStyles().input({className}))}
      {...props}
    />
  )
}

function SidebarHeader({className, ...props}: React.ComponentProps<'div'>) {
  return (
    <div data-slot="sidebar-header" data-sidebar="header" className={sidebarStyles().header({className})} {...props} />
  )
}

function SidebarFooter({className, ...props}: React.ComponentProps<'div'>) {
  return (
    <div data-slot="sidebar-footer" data-sidebar="footer" className={sidebarStyles().footer({className})} {...props} />
  )
}

function SidebarSeparator({className, ...props}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={sidebarStyles().separator({className})}
      {...props}
    />
  )
}

function SidebarContent({className, ...props}: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="sidebar-content"
      data-sidebar="content"
      className={sidebarStyles().content({className})}
      {...props}
    />
  )
}

function SidebarGroup({className, ...props}: React.ComponentProps<'div'>) {
  return (
    <div data-slot="sidebar-group" data-sidebar="group" className={sidebarStyles().group({className})} {...props} />
  )
}

function SidebarGroupLabel({className, render, ...props}: PolymorphicProps<'div'>) {
  return renderElement({
    tag: 'div',
    props: {
      ...props,
      className: sidebarStyles().groupLabel({className}),
    },
    render,
    data: {slot: 'sidebar-group-label', sidebar: 'group-label'},
  })
}

function SidebarGroupAction({className, render, ...props}: PolymorphicProps<'button'>) {
  return renderElement({
    tag: 'button',
    props: {
      ...props,
      className: sidebarStyles().groupAction({className}),
    },
    render,
    data: {slot: 'sidebar-group-action', sidebar: 'group-action'},
  })
}

function SidebarGroupContent({className, ...props}: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="sidebar-group-content"
      data-sidebar="group-content"
      className={sidebarStyles().groupContent({className})}
      {...props}
    />
  )
}

function SidebarMenu({className, ...props}: React.ComponentProps<'ul'>) {
  return <ul data-slot="sidebar-menu" data-sidebar="menu" className={sidebarStyles().menu({className})} {...props} />
}

function SidebarMenuItem({className, ...props}: React.ComponentProps<'li'>) {
  return (
    <li
      data-slot="sidebar-menu-item"
      data-sidebar="menu-item"
      className={sidebarStyles().menuItem({className})}
      {...props}
    />
  )
}

const sidebarMenuButton = tv({
  base: [
    'peer/menu-button group/menu-button flex items-center gap-2 overflow-hidden',
    'rounded-[calc(var(--radius-sm)+2px)] px-2 text-left text-xs h-7',
    // Inactive items are a step quieter than hovered or active ones.
    'text-sidebar-foreground/75 transition-[width,height,padding,color,background-color] duration-100',
    'ring-sidebar-ring outline-hidden',
    'group-has-data-[sidebar=menu-action]/menu-item:pr-8',
    'group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2!',
    'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
    'focus-visible:ring-2',
    'active:bg-sidebar-accent active:text-sidebar-accent-foreground',
    'disabled:pointer-events-none disabled:opacity-50',
    'aria-disabled:pointer-events-none aria-disabled:opacity-50',
    'aria-expanded:hover:bg-sidebar-accent aria-expanded:hover:text-sidebar-accent-foreground',
    'data-active:bg-sidebar-accent font-medium data-active:text-sidebar-accent-foreground',
    '[&_svg]:size-4 [&_svg]:shrink-0 [&>span:last-child]:truncate',
  ],
  variants: {
    variant: {
      default: ['hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'],
      outline: [
        'bg-background shadow-[0_0_0_1px_var(--sidebar-border)]',
        'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
        'hover:shadow-[0_0_0_1px_var(--sidebar-accent)]',
      ],
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

function SidebarMenuButton({
  render,
  isActive = false,
  variant = 'default',
  tooltip,
  className,
  ...props
}: PolymorphicProps<'button'> & {
  isActive?: boolean
  tooltip?: string | React.ComponentProps<typeof TooltipContent>
} & VariantProps<typeof sidebarMenuButton>) {
  const {isMobile, state} = useSidebar()
  const button = renderElement({
    tag: 'button',
    props: {...props, className: sidebarMenuButton({variant, className})},
    render,
    data: {slot: 'sidebar-menu-button', sidebar: 'menu-button', active: isActive},
  })
  if (!tooltip) return button

  const content = typeof tooltip === 'string' ? {children: tooltip} : tooltip
  return (
    <Tooltip isDisabled={state !== 'collapsed' || isMobile}>
      <TooltipTrigger>{button}</TooltipTrigger>
      <TooltipContent side="right" {...content} />
    </Tooltip>
  )
}

function SidebarMenuAction({
  className,
  render,
  showOnHover = false,
  ...props
}: PolymorphicProps<'button'> & {showOnHover?: boolean}) {
  return renderElement({
    tag: 'button',
    props: {
      ...props,
      className: sidebarStyles({showOnHover}).menuAction({className}),
    },
    render,
    data: {slot: 'sidebar-menu-action', sidebar: 'menu-action'},
  })
}

function SidebarMenuBadge({className, ...props}: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="sidebar-menu-badge"
      data-sidebar="menu-badge"
      className={sidebarStyles().menuBadge({className})}
      {...props}
    />
  )
}

function SidebarMenuSkeleton({
  className,
  showIcon = false,
  ...props
}: React.ComponentProps<'div'> & {
  showIcon?: boolean
}) {
  const [width] = React.useState(() => {
    return `${Math.floor(Math.random() * 40) + 50}%`
  })
  const styles = sidebarStyles()

  return (
    <div
      data-slot="sidebar-menu-skeleton"
      data-sidebar="menu-skeleton"
      className={styles.menuSkeleton({className})}
      {...props}
    >
      {showIcon && <Skeleton className={styles.menuSkeletonIcon()} data-sidebar="menu-skeleton-icon" />}
      <Skeleton
        className={styles.menuSkeletonText()}
        data-sidebar="menu-skeleton-text"
        style={
          {
            '--skeleton-width': width,
          } as React.CSSProperties
        }
      />
    </div>
  )
}

function SidebarMenuSub({className, ...props}: React.ComponentProps<'ul'>) {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      data-sidebar="menu-sub"
      className={sidebarStyles().menuSub({className})}
      {...props}
    />
  )
}

function SidebarMenuSubItem({className, ...props}: React.ComponentProps<'li'>) {
  return (
    <li
      data-slot="sidebar-menu-sub-item"
      data-sidebar="menu-sub-item"
      className={sidebarStyles().menuSubItem({className})}
      {...props}
    />
  )
}

function SidebarMenuSubButton({
  render,
  isActive = false,
  className,
  ...props
}: PolymorphicProps<'a'> & {isActive?: boolean}) {
  return renderElement({
    tag: 'a',
    props: {
      ...props,
      className: sidebarStyles().menuSubButton({className}),
    },
    render,
    data: {slot: 'sidebar-menu-sub-button', sidebar: 'menu-sub-button', active: isActive},
  })
}

Sidebar.variants = sidebarStyles
SidebarMenuButton.variants = sidebarMenuButton

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
}
