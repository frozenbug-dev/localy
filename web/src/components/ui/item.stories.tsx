import type {Meta, StoryObj} from '@storybook/tanstack-react'
import {Bell, ChevronRight, Database, Eye, Globe, ImageIcon, Mail, Moon, Shield, Trash, User} from 'lucide-react'

import {Button} from './button'
import {Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle} from './card'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from './item'
import {Switch} from './switch'

const meta = {
  title: 'UI/Item',
  component: Item,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'outline', 'muted'],
    },
    size: {
      control: 'select',
      options: ['sm', 'default', 'lg'],
    },
  },
} satisfies Meta<typeof Item>

export default meta
type Story = StoryObj<typeof meta>

export const ApplicationPreferences: Story = {
  render: () => (
    <Card className="w-96">
      <CardHeader>
        <CardTitle>Application Preferences</CardTitle>
        <CardDescription>Manage your settings and preferences across the app.</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div>
          <h3 className="mb-1 text-xs/relaxed font-medium uppercase tracking-wider text-muted-foreground">Account</h3>
          <ItemGroup>
            <Item variant="outline">
              <ItemMedia variant="icon">
                <User />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Profile</ItemTitle>
                <ItemDescription>Manage your name, avatar, and bio.</ItemDescription>
              </ItemContent>
              <ItemActions>
                <ChevronRight className="size-4 text-muted-foreground" />
              </ItemActions>
            </Item>

            <Item variant="outline">
              <ItemMedia variant="icon">
                <Shield />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Security</ItemTitle>
                <ItemDescription>Two-factor auth and password.</ItemDescription>
              </ItemContent>
              <ItemActions>
                <ChevronRight className="size-4 text-muted-foreground" />
              </ItemActions>
            </Item>
          </ItemGroup>
        </div>

        <ItemSeparator />

        <div>
          <h3 className="mb-1 text-xs/relaxed font-medium uppercase tracking-wider text-muted-foreground">
            Notifications
          </h3>
          <ItemGroup>
            <Item variant="outline">
              <ItemMedia variant="icon">
                <Bell />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Push Notifications</ItemTitle>
                <ItemDescription>Receive alerts on your device.</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Switch />
              </ItemActions>
            </Item>

            <Item variant="outline">
              <ItemMedia variant="icon">
                <Mail />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Email Digest</ItemTitle>
                <ItemDescription>Weekly summary of activity.</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Switch />
              </ItemActions>
            </Item>

            <Item variant="outline">
              <ItemMedia variant="icon">
                <Moon />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Dark Mode</ItemTitle>
                <ItemDescription>Use system preference or override.</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button size="xs" variant="outline">
                  System
                </Button>
              </ItemActions>
            </Item>

            <Item variant="outline">
              <ItemMedia variant="icon">
                <Eye />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Compact View</ItemTitle>
                <ItemDescription>Reduce spacing and font sizes.</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Switch />
              </ItemActions>
            </Item>
          </ItemGroup>
        </div>

        <ItemSeparator />

        <div>
          <h3 className="mb-1 text-xs/relaxed font-medium uppercase tracking-wider text-muted-foreground">
            Data & Privacy
          </h3>
          <ItemGroup>
            <Item variant="outline">
              <ItemMedia variant="icon">
                <Database />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Export Data</ItemTitle>
                <ItemDescription>Download a copy of your data.</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button size="xs" variant="ghost">
                  Export
                </Button>
              </ItemActions>
            </Item>

            <Item variant="outline">
              <ItemMedia variant="icon">
                <Globe />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Language</ItemTitle>
                <ItemDescription>English (US)</ItemDescription>
              </ItemContent>
              <ItemActions>
                <ChevronRight className="size-4 text-muted-foreground" />
              </ItemActions>
            </Item>

            <Item variant="muted">
              <ItemMedia variant="icon">
                <Trash />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Delete Account</ItemTitle>
                <ItemDescription>Permanently remove your data.</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button size="xs" variant="destructive">
                  Delete
                </Button>
              </ItemActions>
            </Item>
          </ItemGroup>
        </div>
      </CardContent>

      <CardFooter>
        <span className="text-xs text-muted-foreground">Last updated: Just now</span>
      </CardFooter>
    </Card>
  ),
}

export const Default: Story = {
  render: () => (
    <div className="w-80">
      <ItemGroup>
        <Item>
          <ItemMedia variant="icon">
            <Mail />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Notification</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>
    </div>
  ),
}

export const Outline: Story = {
  render: () => (
    <div className="w-80">
      <ItemGroup>
        <Item variant="outline">
          <ItemMedia variant="icon">
            <Bell />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Alert Settings</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>
    </div>
  ),
}

export const Muted: Story = {
  render: () => (
    <div className="w-80">
      <ItemGroup>
        <Item variant="muted">
          <ItemMedia variant="icon">
            <Mail />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Archived Message</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>
    </div>
  ),
}

export const Small: Story = {
  render: () => (
    <div className="w-80">
      <ItemGroup>
        <Item size="sm">
          <ItemMedia variant="icon">
            <Mail />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Small Item</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>
    </div>
  ),
}

export const Large: Story = {
  render: () => (
    <div className="w-80">
      <ItemGroup>
        <Item size="lg">
          <ItemMedia variant="icon">
            <Bell />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Large Item</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>
    </div>
  ),
}

export const WithDescription: Story = {
  render: () => (
    <div className="w-80">
      <ItemGroup>
        <Item>
          <ItemMedia variant="icon">
            <Mail />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>New Message</ItemTitle>
            <ItemDescription>You have received a new message from the team.</ItemDescription>
          </ItemContent>
        </Item>
      </ItemGroup>
    </div>
  ),
}

export const WithActions: Story = {
  render: () => (
    <div className="w-80">
      <ItemGroup>
        <Item variant="outline">
          <ItemMedia variant="icon">
            <Mail />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Newsletter</ItemTitle>
            <ItemDescription>Weekly updates from the product team.</ItemDescription>
          </ItemContent>
          <ItemActions>
            <ChevronRight className="size-4" />
          </ItemActions>
        </Item>
      </ItemGroup>
    </div>
  ),
}

export const WithImageMedia: Story = {
  render: () => (
    <div className="w-80">
      <ItemGroup>
        <Item>
          <ItemMedia variant="image">
            <img src="https://github.com/shadcn.png" alt="Avatar" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>shadcn</ItemTitle>
            <ItemDescription>UI component library author.</ItemDescription>
          </ItemContent>
        </Item>
      </ItemGroup>
    </div>
  ),
}

export const WithHeaderAndFooter: Story = {
  render: () => (
    <div className="w-80">
      <ItemGroup>
        <Item variant="outline">
          <ItemHeader>
            <ItemTitle>System Alert</ItemTitle>
            <ItemActions>
              <span className="text-xs text-muted-foreground">2 min ago</span>
            </ItemActions>
          </ItemHeader>
          <ItemContent>
            <ItemDescription>Your backup completed successfully.</ItemDescription>
          </ItemContent>
          <ItemFooter>
            <span className="text-xs text-muted-foreground">ID: #48291</span>
            <ItemActions>
              <Trash size={14} />
            </ItemActions>
          </ItemFooter>
        </Item>
      </ItemGroup>
    </div>
  ),
}

export const SizeComparison: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-3">
      <ItemGroup>
        <Item size="sm">
          <ItemMedia variant="icon">
            <ImageIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Small</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>
      <ItemGroup>
        <Item size="default">
          <ItemMedia variant="icon">
            <ImageIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Default</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>
      <ItemGroup>
        <Item size="lg">
          <ItemMedia variant="icon">
            <ImageIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Large</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>
    </div>
  ),
}

export const VariantComparison: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-3">
      <ItemGroup>
        <Item variant="default">
          <ItemMedia variant="icon">
            <Bell />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Default</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>
      <ItemGroup>
        <Item variant="outline">
          <ItemMedia variant="icon">
            <Bell />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Outline</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>
      <ItemGroup>
        <Item variant="muted">
          <ItemMedia variant="icon">
            <Bell />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Muted</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>
    </div>
  ),
}

export const WithSeparator: Story = {
  render: () => (
    <div className="w-80">
      <ItemGroup>
        <Item>
          <ItemMedia variant="icon">
            <Mail />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>First Item</ItemTitle>
          </ItemContent>
        </Item>
        <ItemSeparator />
        <Item>
          <ItemMedia variant="icon">
            <Bell />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Second Item</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>
    </div>
  ),
}
