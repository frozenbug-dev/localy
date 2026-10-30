import type {Meta, StoryObj} from '@storybook/tanstack-react'
import {Search, Send} from 'lucide-react'

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from './input-group'

const meta = {
  title: 'UI/InputGroup',
  component: InputGroup,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'default', 'lg'],
    },
  },
} satisfies Meta<typeof InputGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <div className="w-80">
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput placeholder="example.com" />
      </InputGroup>
    </div>
  ),
}

export const InlineEnd: Story = {
  render: () => (
    <div className="w-80">
      <InputGroup>
        <InputGroupInput placeholder="Search..." />
        <InputGroupAddon align="inline-end">
          <Search className="size-4" />
        </InputGroupAddon>
      </InputGroup>
    </div>
  ),
}

export const WithButton: Story = {
  render: () => (
    <div className="w-80">
      <InputGroup>
        <InputGroupInput placeholder="Enter message..." />
        <InputGroupAddon align="inline-end">
          <InputGroupButton>
            <Send className="size-4" />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  ),
}

export const WithMultipleAddons: Story = {
  render: () => (
    <div className="w-80">
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>$</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput placeholder="0.00" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>USD</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  ),
}

export const WithTextarea: Story = {
  render: () => (
    <div className="w-80">
      <InputGroup>
        <InputGroupAddon align="block-start">
          <InputGroupText>Description</InputGroupText>
        </InputGroupAddon>
        <InputGroupTextarea placeholder="Enter a detailed description..." rows={4} />
      </InputGroup>
    </div>
  ),
}

export const Disabled: Story = {
  render: () => (
    <div className="w-80">
      <InputGroup data-disabled="true">
        <InputGroupAddon>
          <InputGroupText>@</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput disabled placeholder="username" />
      </InputGroup>
    </div>
  ),
}

export const Invalid: Story = {
  render: () => (
    <div className="w-80">
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>Email</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-invalid placeholder="invalid-email" />
      </InputGroup>
    </div>
  ),
}

export const Small: Story = {
  render: () => (
    <div className="w-80">
      <InputGroup size="sm">
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput placeholder="example.com" />
      </InputGroup>
    </div>
  ),
}

export const Large: Story = {
  render: () => (
    <div className="w-80">
      <InputGroup size="lg">
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput placeholder="example.com" />
      </InputGroup>
    </div>
  ),
}

export const SizeComparison: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <InputGroup size="sm">
        <InputGroupAddon>
          <InputGroupText>SM</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput placeholder="Small input" />
      </InputGroup>
      <InputGroup size="default">
        <InputGroupAddon>
          <InputGroupText>DF</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput placeholder="Default input" />
      </InputGroup>
      <InputGroup size="lg">
        <InputGroupAddon>
          <InputGroupText>LG</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput placeholder="Large input" />
      </InputGroup>
    </div>
  ),
}
