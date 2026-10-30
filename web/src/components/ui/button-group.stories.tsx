import type {Meta, StoryObj} from '@storybook/tanstack-react'
import {Copy, Download, Trash} from 'lucide-react'

import {Button} from './button'
import {ButtonGroup, ButtonGroupText} from './button-group'

const meta = {
  title: 'UI/ButtonGroup',
  component: ButtonGroup,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    orientation: {
      control: 'select',
      options: ['horizontal', 'vertical'],
    },
  },
} satisfies Meta<typeof ButtonGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <ButtonGroup>
      <Button>One</Button>
      <Button>Two</Button>
      <Button>Three</Button>
    </ButtonGroup>
  ),
}

export const Vertical: Story = {
  render: () => (
    <ButtonGroup orientation="vertical">
      <Button>One</Button>
      <Button>Two</Button>
      <Button>Three</Button>
    </ButtonGroup>
  ),
}

export const WithOutline: Story = {
  render: () => (
    <ButtonGroup>
      <Button variant="outline">Cancel</Button>
      <Button variant="outline">Save</Button>
    </ButtonGroup>
  ),
}

export const WithIcons: Story = {
  render: () => (
    <ButtonGroup>
      <Button>
        <Copy />
        Copy
      </Button>
      <Button>
        <Download />
        Download
      </Button>
      <Button variant="destructive">
        <Trash />
        Delete
      </Button>
    </ButtonGroup>
  ),
}

export const WithText: Story = {
  render: () => (
    <ButtonGroup>
      <Button variant="outline">Prev</Button>
      <ButtonGroupText>Page 3 of 12</ButtonGroupText>
      <Button variant="outline">Next</Button>
    </ButtonGroup>
  ),
}

export const Mixed: Story = {
  render: () => (
    <ButtonGroup>
      <ButtonGroupText>3 items</ButtonGroupText>
      <Button variant="outline">
        <Copy />
        Copy
      </Button>
      <Button variant="outline">
        <Download />
        Export
      </Button>
    </ButtonGroup>
  ),
}

export const Small: Story = {
  render: () => (
    <ButtonGroup>
      <Button size="sm">One</Button>
      <Button size="sm">Two</Button>
      <Button size="sm">Three</Button>
    </ButtonGroup>
  ),
}

export const Large: Story = {
  render: () => (
    <ButtonGroup>
      <Button size="lg">One</Button>
      <Button size="lg">Two</Button>
      <Button size="lg">Three</Button>
    </ButtonGroup>
  ),
}

export const SizeComparison: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <ButtonGroup>
        <Button size="xs">XS</Button>
        <Button size="xs">Extra Small</Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button size="sm">SM</Button>
        <Button size="sm">Small</Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button size="default">DF</Button>
        <Button size="default">Default</Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button size="lg">LG</Button>
        <Button size="lg">Large</Button>
      </ButtonGroup>
    </div>
  ),
}

export const WithIconsSized: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <ButtonGroup>
        <Button size="icon-sm">
          <Copy />
        </Button>
        <Button size="icon-sm">
          <Download />
        </Button>
        <Button size="icon-sm" variant="destructive">
          <Trash />
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button size="icon">
          <Copy />
        </Button>
        <Button size="icon">
          <Download />
        </Button>
        <Button size="icon" variant="destructive">
          <Trash />
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button size="icon-lg">
          <Copy />
        </Button>
        <Button size="icon-lg">
          <Download />
        </Button>
        <Button size="icon-lg" variant="destructive">
          <Trash />
        </Button>
      </ButtonGroup>
    </div>
  ),
}
