import type {Meta, StoryObj} from '@storybook/tanstack-react'

import {Switch} from './switch'

const meta = {
  title: 'UI/Switch',
  component: Switch,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: {
    'aria-label': 'Example switch',
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'default'],
    },
    isSelected: {
      control: 'boolean',
    },
    isDisabled: {
      control: 'boolean',
    },
  },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    defaultSelected: false,
  },
}

export const Checked: Story = {
  args: {
    defaultSelected: true,
  },
}

export const Small: Story = {
  args: {
    size: 'sm',
    defaultSelected: true,
  },
}

export const Disabled: Story = {
  args: {
    isDisabled: true,
    defaultSelected: false,
  },
}

export const DisabledChecked: Story = {
  args: {
    isDisabled: true,
    defaultSelected: true,
  },
}
