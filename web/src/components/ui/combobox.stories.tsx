import type {Meta, StoryObj} from '@storybook/tanstack-react'

import {Combobox, ComboboxContent, ComboboxInput, ComboboxItem} from './combobox'

const meta = {
  title: 'UI/Combobox',
  component: Combobox,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Combobox>

export default meta
type Story = StoryObj<typeof meta>

const fruits = ['Apple', 'Apricot', 'Banana', 'Blackberry', 'Cherry', 'Grape', 'Orange', 'Peach', 'Pear']

const ComboboxDemo = (props: Partial<React.ComponentProps<typeof Combobox>>) => (
  <Combobox aria-label="Fruit" {...props}>
    <ComboboxInput placeholder="Search fruit…" />
    <ComboboxContent>
      {fruits.map(fruit => (
        <ComboboxItem key={fruit} id={fruit}>
          {fruit}
        </ComboboxItem>
      ))}
    </ComboboxContent>
  </Combobox>
)

export const Default: Story = {
  render: () => (
    <div className="w-80">
      <ComboboxDemo />
    </div>
  ),
}

export const WithSelection: Story = {
  render: () => (
    <div className="w-80">
      <ComboboxDemo defaultSelectedKey="Cherry" />
    </div>
  ),
}

export const CustomValue: Story = {
  render: () => (
    <div className="w-80">
      <ComboboxDemo allowsCustomValue />
    </div>
  ),
}
