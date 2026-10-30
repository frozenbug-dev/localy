import type {Meta, StoryObj} from '@storybook/tanstack-react'

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from './select'

const meta = {
  title: 'UI/Select',
  component: Select,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

const SelectDemo = ({
  size = 'default',
  ...props
}: React.ComponentProps<typeof Select> & {size?: 'sm' | 'default' | 'lg'}) => (
  <Select {...props}>
    <SelectTrigger size={size}>
      <SelectValue>Select a fruit</SelectValue>
    </SelectTrigger>
    <SelectContent>
      <SelectItem id="apple">Apple</SelectItem>
      <SelectItem id="banana">Banana</SelectItem>
      <SelectItem id="orange">Orange</SelectItem>
      <SelectItem id="grape">Grape</SelectItem>
    </SelectContent>
  </Select>
)

export const Default: Story = {
  render: () => (
    <div className="w-80">
      <SelectDemo />
    </div>
  ),
}

export const Small: Story = {
  render: () => (
    <div className="w-80">
      <SelectDemo size="sm" />
    </div>
  ),
}

export const Large: Story = {
  render: () => (
    <div className="w-80">
      <SelectDemo size="lg" />
    </div>
  ),
}

export const Disabled: Story = {
  render: () => (
    <div className="w-80">
      <Select isDisabled>
        <SelectTrigger>
          <SelectValue>Select a fruit</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem id="apple">Apple</SelectItem>
          <SelectItem id="banana">Banana</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
}

export const Invalid: Story = {
  render: () => (
    <div className="w-80">
      <Select isInvalid>
        <SelectTrigger>
          <SelectValue>Select a fruit</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem id="apple">Apple</SelectItem>
          <SelectItem id="banana">Banana</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
}

export const WithGroups: Story = {
  render: () => (
    <div className="w-80">
      <Select>
        <SelectTrigger>
          <SelectValue>Select a food</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectGroup id="fruits">
            <SelectLabel>Fruits</SelectLabel>
            <SelectItem id="apple">Apple</SelectItem>
            <SelectItem id="banana">Banana</SelectItem>
            <SelectItem id="orange">Orange</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup id="vegetables">
            <SelectLabel>Vegetables</SelectLabel>
            <SelectItem id="carrot">Carrot</SelectItem>
            <SelectItem id="broccoli">Broccoli</SelectItem>
            <SelectItem id="spinach">Spinach</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  ),
}

export const SizeComparison: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <Select>
        <SelectTrigger size="sm">
          <SelectValue>Small select</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem id="a">Option A</SelectItem>
          <SelectItem id="b">Option B</SelectItem>
        </SelectContent>
      </Select>
      <Select>
        <SelectTrigger size="default">
          <SelectValue>Default select</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem id="a">Option A</SelectItem>
          <SelectItem id="b">Option B</SelectItem>
        </SelectContent>
      </Select>
      <Select>
        <SelectTrigger size="lg">
          <SelectValue>Large select</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem id="a">Option A</SelectItem>
          <SelectItem id="b">Option B</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
}
