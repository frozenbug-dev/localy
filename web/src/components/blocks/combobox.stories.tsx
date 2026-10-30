import type {Meta, StoryObj} from '@storybook/tanstack-react'
import {CheckCircle, Circle, CircleDashed, CircleDot, XCircle} from 'lucide-react'
import * as React from 'react'

import {PillCombobox, MultiPillCombobox} from './combobox'

const meta = {
  title: 'Blocks/Combobox',
  component: PillCombobox<Status>,
  parameters: {layout: 'centered'},
} satisfies Meta<typeof PillCombobox<Status>>

export default meta
type Story = StoryObj<typeof meta>

interface Status {
  id: string
  label: string
  icon: React.ComponentType<{className?: string}>
}

const statuses: Status[] = [
  {id: 'backlog', label: 'Backlog', icon: CircleDashed},
  {id: 'todo', label: 'Todo', icon: Circle},
  {id: 'in-progress', label: 'In Progress', icon: CircleDot},
  {id: 'done', label: 'Done', icon: CheckCircle},
  {id: 'canceled', label: 'Canceled', icon: XCircle},
]

export const WithStatuses: Story = {
  args: {
    value: null,
    onChange: () => {},
    options: statuses,
    searchBy: ['label'],
    idKey: 'id',
    label: ({option}) => {
      if (!option) return 'Status'
      const Icon = option.icon
      return (
        <>
          <Icon className="size-4" />
          {option.label}
        </>
      )
    },
  },
  render: args => {
    const [status, setStatus] = React.useState<Status | null>(args.value)

    return (
      <div className="w-64">
        <PillCombobox
          value={status}
          onChange={setStatus}
          options={args.options}
          searchBy={args.searchBy}
          idKey={args.idKey}
          label={args.label}
        />
      </div>
    )
  },
}

export const WithStatusesMulti: StoryObj<typeof MultiPillCombobox<Status>> = {
  args: {
    value: [statuses[0]],
    onChange: () => {},
    options: statuses,
    searchBy: ['label'],
    idKey: 'id',
    placeholder: 'Select statuses...',
    label: ({option}) => {
      const Icon = option.icon
      return (
        <>
          <Icon className="size-4" />
          {option.label}
        </>
      )
    },
  },
  render: args => {
    const [selected, setSelected] = React.useState<Status[]>([...args.value])

    return (
      <div className="w-80">
        <MultiPillCombobox
          value={selected}
          onChange={setSelected}
          options={args.options}
          searchBy={args.searchBy}
          idKey={args.idKey}
          label={args.label}
          placeholder={args.placeholder}
        />
      </div>
    )
  },
}
