import type {Meta, StoryObj} from '@storybook/tanstack-react'
import {Settings} from 'lucide-react'

import {Button} from './button'
import {Input} from './input'
import {Label} from './label'
import {Popover, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger} from './popover'

const meta = {
  title: 'UI/Popover',
  component: Popover,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Popover>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <PopoverTrigger>
      <Button variant="outline">Open popover</Button>
      <Popover>
        <PopoverHeader>
          <PopoverTitle>Dimensions</PopoverTitle>
          <PopoverDescription>Set the dimensions for the layer.</PopoverDescription>
        </PopoverHeader>
        <div className="grid gap-2">
          <div className="grid grid-cols-3 items-center gap-4">
            <Label htmlFor="width">Width</Label>
            <Input id="width" defaultValue="100%" className="col-span-2 h-8" />
          </div>
          <div className="grid grid-cols-3 items-center gap-4">
            <Label htmlFor="maxWidth">Max. width</Label>
            <Input id="maxWidth" defaultValue="300px" className="col-span-2 h-8" />
          </div>
          <div className="grid grid-cols-3 items-center gap-4">
            <Label htmlFor="height">Height</Label>
            <Input id="height" defaultValue="25px" className="col-span-2 h-8" />
          </div>
          <div className="grid grid-cols-3 items-center gap-4">
            <Label htmlFor="maxHeight">Max. height</Label>
            <Input id="maxHeight" defaultValue="none" className="col-span-2 h-8" />
          </div>
        </div>
      </Popover>
    </PopoverTrigger>
  ),
}

export const IconTrigger: Story = {
  render: () => (
    <PopoverTrigger>
      <Button variant="outline" size="icon">
        <Settings />
      </Button>
      <Popover className="w-64">
        <PopoverHeader>
          <PopoverTitle>Settings</PopoverTitle>
          <PopoverDescription>Manage your preferences.</PopoverDescription>
        </PopoverHeader>
        <div className="text-sm text-muted-foreground">No settings available yet.</div>
      </Popover>
    </PopoverTrigger>
  ),
}

export const PlacementTop: Story = {
  render: () => (
    <div className="pt-20">
      <PopoverTrigger>
        <Button variant="outline">Top placement</Button>
        <Popover placement="top">
          <PopoverHeader>
            <PopoverTitle>Top placed</PopoverTitle>
            <PopoverDescription>This popover opens to the top.</PopoverDescription>
          </PopoverHeader>
        </Popover>
      </PopoverTrigger>
    </div>
  ),
}
