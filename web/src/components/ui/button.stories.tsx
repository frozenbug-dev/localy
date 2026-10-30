import type {Meta, StoryObj} from '@storybook/tanstack-react'
import {Download, Mail, Plus, Trash} from 'lucide-react'
import * as React from 'react'

import {Button} from './button'

const meta = {
  title: 'UI/Button',
  component: Button,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'outline', 'secondary', 'ghost', 'destructive', 'link'],
    },
    size: {
      control: 'select',
      options: ['default', 'xs', 'sm', 'lg', 'icon', 'icon-xs', 'icon-sm', 'icon-lg'],
    },
    disabled: {
      control: 'boolean',
    },
    isPending: {
      control: 'boolean',
    },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    children: 'Button',
    variant: 'default',
    size: 'default',
  },
}

export const Outline: Story = {
  args: {
    children: 'Button',
    variant: 'outline',
  },
}

export const Secondary: Story = {
  args: {
    children: 'Button',
    variant: 'secondary',
  },
}

export const Ghost: Story = {
  args: {
    children: 'Button',
    variant: 'ghost',
  },
}

export const Destructive: Story = {
  args: {
    children: 'Button',
    variant: 'destructive',
  },
}

export const Link: Story = {
  args: {
    children: 'Button',
    variant: 'link',
  },
}

export const Small: Story = {
  args: {
    children: 'Button',
    size: 'sm',
  },
}

export const Large: Story = {
  args: {
    children: 'Button',
    size: 'lg',
  },
}

export const ExtraSmall: Story = {
  args: {
    children: 'Button',
    size: 'xs',
  },
}

export const Disabled: Story = {
  args: {
    children: 'Button',
    disabled: true,
  },
}

export const WithIconBefore: Story = {
  args: {
    children: (
      <>
        <Plus />
        Add Item
      </>
    ),
  },
}

export const WithIconAfter: Story = {
  args: {
    children: (
      <>
        Download
        <Download />
      </>
    ),
  },
}

export const IconOnly: Story = {
  args: {
    children: <Mail />,
    size: 'icon',
  },
}

export const DestructiveWithIcon: Story = {
  args: {
    children: (
      <>
        <Trash />
        Delete
      </>
    ),
    variant: 'destructive',
  },
}

export const Loading: Story = {
  args: {
    children: 'Save',
    isPending: true,
  },
}

export const LoadingToggle: Story = {
  render: () => {
    const [pending, setPending] = React.useState(false)
    return (
      <Button
        isPending={pending}
        onClick={() => {
          setPending(true)
          setTimeout(() => setPending(false), 2000)
        }}
      >
        Save
      </Button>
    )
  },
}
