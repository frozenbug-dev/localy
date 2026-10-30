import type {Meta, StoryObj} from '@storybook/tanstack-react'
import {Bell, Check, ExternalLink} from 'lucide-react'

import {Badge} from './badge'

const meta = {
  title: 'UI/Badge',
  component: Badge,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'secondary', 'destructive', 'outline', 'ghost', 'link'],
    },
  },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    children: 'Badge',
    variant: 'default',
  },
}

export const Secondary: Story = {
  args: {
    children: 'Badge',
    variant: 'secondary',
  },
}

export const Destructive: Story = {
  args: {
    children: 'Badge',
    variant: 'destructive',
  },
}

export const Outline: Story = {
  args: {
    children: 'Badge',
    variant: 'outline',
  },
}

export const Ghost: Story = {
  args: {
    children: 'Badge',
    variant: 'ghost',
  },
}

export const Link: Story = {
  args: {
    children: 'Badge',
    variant: 'link',
  },
}

export const WithIconStart: Story = {
  render: () => (
    <div className="flex gap-2">
      <Badge>
        <Check data-icon="inline-start" />
        Approved
      </Badge>
      <Badge variant="secondary">
        <Bell data-icon="inline-start" />
        Notifications
      </Badge>
      <Badge variant="destructive">
        <Bell data-icon="inline-start" />
        Error
      </Badge>
    </div>
  ),
}

export const WithIconEnd: Story = {
  render: () => (
    <div className="flex gap-2">
      <Badge>
        External
        <ExternalLink data-icon="inline-end" />
      </Badge>
      <Badge variant="secondary">
        Verified
        <Check data-icon="inline-end" />
      </Badge>
    </div>
  ),
}

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge variant="default">Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="destructive">Destructive</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="ghost">Ghost</Badge>
      <Badge variant="link">Link</Badge>
    </div>
  ),
}
