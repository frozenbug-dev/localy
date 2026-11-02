import type {Meta, StoryObj} from '@storybook/tanstack-react'
import * as React from 'react'
import type {NamespaceIcon} from 'server/zero/schema'

import {IconColorPicker, type IconColorValue} from './icon-color-picker'
import {namespaceIconOptions} from './namespace-icons'

function StatefulPicker({initialValue}: {initialValue: IconColorValue<NamespaceIcon>}) {
  const [value, setValue] = React.useState(initialValue)
  return (
    <div className="flex items-center gap-3">
      <IconColorPicker value={value} onChange={setValue} icons={namespaceIconOptions} />
      <code className="text-muted-foreground text-xs">
        {value.icon} · {value.color}
      </code>
    </div>
  )
}

const meta = {
  title: 'Blocks/IconColorPicker',
  component: StatefulPicker,
  parameters: {layout: 'centered'},
} satisfies Meta<typeof StatefulPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {args: {initialValue: {icon: 'folder', color: 'gray'}}}

export const WithPresetValue: Story = {args: {initialValue: {icon: 'shopping-cart', color: 'violet'}}}
