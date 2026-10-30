import type {Meta, StoryObj} from '@storybook/tanstack-react'

import {Textarea} from './textarea'

const meta = {
  title: 'UI/Textarea',
  component: Textarea,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    disabled: {
      control: 'boolean',
    },
    placeholder: {
      control: 'text',
    },
    size: {
      control: 'select',
      options: ['sm', 'default', 'lg'],
    },
  },
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    placeholder: 'Type your message...',
    className: 'w-80',
  },
}

export const WithValue: Story = {
  args: {
    defaultValue:
      'This is some pre-filled content that spans multiple lines to demonstrate how the textarea handles longer text content properly.',
    className: 'w-80',
    rows: 4,
  },
}

export const Disabled: Story = {
  args: {
    placeholder: 'Cannot edit this...',
    disabled: true,
    className: 'w-80',
  },
}

export const Invalid: Story = {
  args: {
    placeholder: 'Invalid input...',
    'aria-invalid': true,
    className: 'w-80',
  },
}

export const AutoResize: Story = {
  args: {
    placeholder: 'Type to see auto-resize behavior...',
    className: 'w-80 field-sizing-content',
  },
}

export const Small: Story = {
  args: {
    placeholder: 'Small textarea...',
    size: 'sm',
    className: 'w-80',
  },
}

export const Large: Story = {
  args: {
    placeholder: 'Large textarea...',
    size: 'lg',
    className: 'w-80',
  },
}

export const SizeComparison: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <Textarea size="sm" placeholder="Small textarea" />
      <Textarea size="default" placeholder="Default textarea" />
      <Textarea size="lg" placeholder="Large textarea" />
    </div>
  ),
}
