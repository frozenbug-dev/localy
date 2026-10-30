import type {Meta, StoryObj} from '@storybook/tanstack-react'
import * as React from 'react'

import {RadioGroup, RadioGroupItem} from './radio-group'

const meta = {
  title: 'UI/RadioGroup',
  component: RadioGroup,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    disabled: {
      control: 'boolean',
    },
    'aria-invalid': {
      control: 'boolean',
    },
  },
} satisfies Meta<typeof RadioGroup>

export default meta
type Story = StoryObj<typeof meta>

function RadioGroupDemo({
  value,
  ...props
}: Omit<React.ComponentProps<typeof RadioGroup>, 'children'> & {value?: string}) {
  const [selected, setSelected] = React.useState(value ?? '')
  return (
    <RadioGroup value={selected} onValueChange={setSelected} {...props}>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="option-one" id="option-one" />
        <label htmlFor="option-one" className="text-sm peer-data-disabled:opacity-40">
          Option One
        </label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="option-two" id="option-two" />
        <label htmlFor="option-two" className="text-sm peer-data-disabled:opacity-40">
          Option Two
        </label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="option-three" id="option-three" />
        <label htmlFor="option-three" className="text-sm peer-data-disabled:opacity-40">
          Option Three
        </label>
      </div>
    </RadioGroup>
  )
}

export const Default: Story = {
  render: args => <RadioGroupDemo {...args} />,
}

export const Checked: Story = {
  render: args => <RadioGroupDemo {...args} value="option-one" />,
}

export const DisabledItem: Story = {
  render: args => (
    <RadioGroup {...args}>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="option-one" id="disabled-item-one" />
        <label htmlFor="disabled-item-one" className="text-sm peer-data-disabled:opacity-40">
          Enabled
        </label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="option-two" id="disabled-item-two" disabled />
        <label htmlFor="disabled-item-two" className="text-sm peer-data-disabled:opacity-40">
          Disabled
        </label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="option-three" id="disabled-item-three" />
        <label htmlFor="disabled-item-three" className="text-sm peer-data-disabled:opacity-40">
          Enabled
        </label>
      </div>
    </RadioGroup>
  ),
}

export const DisabledGroup: Story = {
  args: {
    disabled: true,
  },
  render: args => <RadioGroupDemo {...args} value="option-one" />,
}

export const Invalid: Story = {
  args: {
    'aria-invalid': true,
  },
  render: args => <RadioGroupDemo {...args} value="option-one" />,
}
