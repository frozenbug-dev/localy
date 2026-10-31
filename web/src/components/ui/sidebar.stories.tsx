import {
  AccountSetting01Icon,
  Activity01Icon,
  Add01Icon,
  ArrowDown01Icon,
  Briefcase01Icon,
  Building02Icon,
  Layout01Icon,
  Login01Icon,
  Logout01Icon,
  Search,
} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import type {Meta, StoryObj} from '@storybook/tanstack-react'
import {LayoutGroup, motion} from 'motion/react'
import {Fragment, useRef, useState} from 'react'

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from './breadcrumb'
import {Collapsible, CollapsibleContent, CollapsibleTrigger} from './collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from './dropdown-menu'
import {Separator} from './separator'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
} from './sidebar'

const meta = {
  title: 'UI/Sidebar',
  component: AppSidebar,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof AppSidebar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-12 shrink-0 items-center gap-2 px-4">
          <SidebarTrigger className="-ml-1" />
          <div>
            <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
          </div>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink render={props => <a {...props} href="#" />}>Work</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink render={props => <a {...props} href="#" />}>Project Alpha</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>Timesheet</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <div className="grid auto-rows-min gap-4 md:grid-cols-3">
            <div className="bg-muted/50 aspect-video rounded-xl" />
            <div className="bg-muted/50 aspect-video rounded-xl" />
            <div className="bg-muted/50 aspect-video rounded-xl" />
          </div>
          <div className="bg-muted/50 min-h-screen flex-1 rounded-xl md:min-h-min" />
        </div>
      </SidebarInset>
    </SidebarProvider>
  ),
}

const data = {
  navMain: [
    {
      title: 'Activity',
      url: '#',
      icon: Activity01Icon,
    },
    {
      title: 'Company',
      icon: Building02Icon,
      items: [
        {title: 'Employees', url: '#'},
        {title: 'Timesheets', url: '#'},
      ],
    },
    {
      title: 'Workspace',
      icon: Layout01Icon,
      items: [
        {title: 'Clients', url: '#'},
        {title: 'Projects', url: '#'},
      ],
    },
    {
      title: 'Work',
      icon: Briefcase01Icon,
      items: [
        {
          title: 'Project Alpha',
          items: [
            {title: 'Timesheet', url: '#', isActive: true},
            {title: 'Reports', url: '#'},
          ],
        },
        {
          title: 'Project Beta',
          items: [
            {title: 'Timesheet', url: '#'},
            {title: 'Reports', url: '#'},
          ],
        },
        {
          title: 'Project Gamma',
          items: [
            {title: 'Timesheet', url: '#'},
            {title: 'Reports', url: '#'},
          ],
        },
      ],
    },
  ],
}

function DropIndicator() {
  return <div className="bg-foreground/5 pointer-events-none mx-2 h-2 shrink-0 rounded" />
}

function WorkSection({
  projects,
}: {
  projects: {
    title: string
    items: {title: string; url: string; isActive?: boolean}[]
  }[]
}) {
  const [items, setItems] = useState(projects)
  const [dropTarget, setDropTarget] = useState<number | null>(null)
  const dropTargetRef = useRef<number | null>(null)

  const clearDropTarget = () => {
    dropTargetRef.current = null
    setDropTarget(null)
  }

  const handleDragStart = (e: React.DragEvent<HTMLButtonElement>, index: number) => {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', index.toString())
    e.currentTarget.style.opacity = '0.5'
  }

  const handleDragEnd = (e: React.DragEvent<HTMLButtonElement>) => {
    e.currentTarget.style.opacity = '1'
    clearDropTarget()
  }

  const handleDragOver = (e: React.DragEvent<HTMLElement>, index: number) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    const rect = e.currentTarget.getBoundingClientRect()
    const midY = rect.top + rect.height / 2
    const targetIndex = e.clientY < midY ? index : index + 1
    if (dropTargetRef.current !== targetIndex) {
      dropTargetRef.current = targetIndex
      setDropTarget(targetIndex)
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLElement>) => {
    e.preventDefault()
    const rawDropAt = dropTargetRef.current
    if (rawDropAt === null) return
    const dragIndex = Number(e.dataTransfer.getData('text/plain'))
    clearDropTarget()
    if (dragIndex === rawDropAt || dragIndex === rawDropAt - 1) return
    const dropIndex = rawDropAt > dragIndex ? rawDropAt - 1 : rawDropAt
    setItems(prev => {
      const next = [...prev]
      const [removed] = next.splice(dragIndex, 1)
      next.splice(dropIndex, 0, removed)
      return next
    })
  }

  return (
    <SidebarMenu>
      {dropTarget === 0 && <DropIndicator />}
      <LayoutGroup>
        {items.map((project, index) => (
          <Fragment key={project.title}>
            <motion.li
              layout
              data-slot="sidebar-menu-item"
              data-sidebar="menu-item"
              className="group/menu-item relative"
              onDragOver={e => handleDragOver(e, index)}
              onDrop={handleDrop}
            >
              <Collapsible defaultOpen>
                <CollapsibleTrigger
                  render={props => (
                    <SidebarMenuButton
                      {...props}
                      className="font-medium"
                      draggable
                      onDragStart={e => handleDragStart(e, index)}
                      onDragEnd={handleDragEnd}
                    />
                  )}
                >
                  {project.title}
                  <HugeiconsIcon
                    icon={ArrowDown01Icon}
                    strokeWidth={2}
                    className="text-muted-foreground size-3.5 shrink-0 transition-transform duration-150 group-aria-expanded/menu-button:rotate-180"
                  />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub className="mx-0 border-l-0 px-1">
                    {project.items.map(nested => (
                      <SidebarMenuSubItem key={nested.title}>
                        <SidebarMenuSubButton
                          render={props => <a {...props} href={nested.url} />}
                          isActive={nested.isActive}
                        >
                          {nested.title}
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </Collapsible>
            </motion.li>
            {dropTarget === index + 1 && <DropIndicator />}
          </Fragment>
        ))}
      </LayoutGroup>
      <div
        className="h-2 shrink-0"
        onDragOver={e => {
          e.preventDefault()
          e.dataTransfer.dropEffect = 'move'
          if (dropTargetRef.current !== items.length) {
            dropTargetRef.current = items.length
            setDropTarget(items.length)
          }
        }}
        onDrop={handleDrop}
      />
    </SidebarMenu>
  )
}

const mockAccounts = [
  {
    name: 'Arpad Gabor',
    workspaces: [
      {name: 'Webamboos', active: true},
      {name: 'Side Project', active: false},
    ],
  },
  {
    name: 'Acme Corp',
    workspaces: [
      {name: 'Marketing Team', active: false},
      {name: 'Engineering', active: false},
    ],
  },
]

function WorkspaceSwitcher() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={props => <SidebarMenuButton {...props} className="h-auto! py-2!" />}>
        <img src="https://placehold.co/200x200.png" className="size-5 rounded-full" />
        <div className="flex flex-col gap-0.5 leading-none">
          <span className="font-medium">Webamboos</span>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" side="right" sideOffset={12} align="start">
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <HugeiconsIcon icon={AccountSetting01Icon} strokeWidth={2} />
            Settings
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Switch Workspace</DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-52">
            {mockAccounts.map(account => (
              <DropdownMenuRadioGroup
                key={account.name}
                value={account.workspaces.find(workspace => workspace.active)?.name ?? ''}
                onValueChange={() => {}}
              >
                <DropdownMenuLabel>{account.name}</DropdownMenuLabel>
                {account.workspaces.map(workspace => (
                  <DropdownMenuRadioItem key={workspace.name} value={workspace.name}>
                    {workspace.name}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
              Create / Join Workspace
            </DropdownMenuItem>
            <DropdownMenuItem>
              <HugeiconsIcon icon={Login01Icon} strokeWidth={2} />
              Login into another account
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function AppSidebar({...props}: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem className="flex justify-between">
            <WorkspaceSwitcher />
            <SidebarMenuButton className="h-auto! shrink py-2!">
              <HugeiconsIcon icon={Search} />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {data.navMain.map(section => {
          if (!section.items?.length) {
            return (
              <SidebarGroup key={section.title}>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton render={props => <a {...props} href={section.url} />} className="font-medium">
                      <HugeiconsIcon icon={section.icon} strokeWidth={2} />
                      {section.title}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroup>
            )
          }

          const isWork = section.title === 'Work'

          return (
            <SidebarGroup key={section.title}>
              <Collapsible defaultOpen>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <CollapsibleTrigger render={props => <SidebarMenuButton {...props} className="font-medium" />}>
                      <HugeiconsIcon icon={section.icon} strokeWidth={2} />
                      {section.title}
                      <HugeiconsIcon
                        icon={ArrowDown01Icon}
                        strokeWidth={2}
                        className="text-muted-foreground size-3.5 shrink-0 transition-transform duration-150 group-aria-expanded/menu-button:rotate-180"
                      />
                    </CollapsibleTrigger>
                  </SidebarMenuItem>
                </SidebarMenu>
                <CollapsibleContent>
                  {isWork ? (
                    <WorkSection
                      projects={
                        section.items as {
                          title: string
                          items: {
                            title: string
                            url: string
                            isActive?: boolean
                          }[]
                        }[]
                      }
                    />
                  ) : (
                    <SidebarMenu>
                      {(section.items as {title: string; url: string}[]).map(item => (
                        <SidebarMenuItem key={item.title}>
                          <SidebarMenuButton render={props => <a {...props} href={item.url} />} className="pl-6">
                            {item.title}
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  )}
                </CollapsibleContent>
              </Collapsible>
            </SidebarGroup>
          )
        })}
      </SidebarContent>
    </Sidebar>
  )
}
