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
  args: {
    'aria-label': 'Options',
  },
  argTypes: {
    isDisabled: {
      control: 'boolean',
    },
    isInvalid: {
      control: 'boolean',
    },
  },
} satisfies Meta<typeof RadioGroup>

export default meta
type Story = StoryObj<typeof meta>

function RadioGroupDemo({
  value,
  ...props
}: Omit<React.ComponentProps<typeof RadioGroup>, 'children' | 'value'> & {value?: string}) {
  const [selected, setSelected] = React.useState(value ?? '')
  return (
    <RadioGroup value={selected} onChange={setSelected} {...props}>
      <RadioGroupItem value="option-one">Option One</RadioGroupItem>
      <RadioGroupItem value="option-two">Option Two</RadioGroupItem>
      <RadioGroupItem value="option-three">Option Three</RadioGroupItem>
    </RadioGroup>
  )
}

export const Default: Story = {
  render: args => <RadioGroupDemo {...args} value={undefined} />,
}

export const Checked: Story = {
  render: args => <RadioGroupDemo {...args} value="option-one" />,
}

export const DisabledItem: Story = {
  render: args => (
    <RadioGroup {...args}>
      <RadioGroupItem value="option-one">Enabled</RadioGroupItem>
      <RadioGroupItem value="option-two" isDisabled>
        Disabled
      </RadioGroupItem>
      <RadioGroupItem value="option-three">Enabled</RadioGroupItem>
    </RadioGroup>
  ),
}

export const DisabledGroup: Story = {
  args: {
    isDisabled: true,
  },
  render: args => <RadioGroupDemo {...args} value="option-one" />,
}

export const Invalid: Story = {
  args: {
    isInvalid: true,
  },
  render: args => <RadioGroupDemo {...args} value="option-one" />,
}
