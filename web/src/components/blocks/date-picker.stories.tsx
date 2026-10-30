import {CalendarDate, today, type CalendarDate as CalendarDateType} from '@internationalized/date'
import type {Meta, StoryObj} from '@storybook/tanstack-react'
import * as React from 'react'

import {DatePicker, RangeDatePicker} from './date-picker'

type DateRangeType = {start: CalendarDate; end: CalendarDate} | null

const meta = {
  title: 'Blocks/DatePicker',
  component: DatePicker,
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof DatePicker>

export default meta
type Story = StoryObj<typeof meta>

function StateWrapper({
  initialValue,
  ...props
}: Omit<React.ComponentProps<typeof DatePicker>, 'value' | 'onChange'> & {initialValue: CalendarDateType | null}) {
  const [value, setValue] = React.useState<CalendarDateType | null>(initialValue)
  return <DatePicker {...props} value={value} onChange={setValue} />
}

export const Default: Story = {
  args: {value: null, onChange: () => {}},
  render: () => <StateWrapper initialValue={null} />,
}

export const WithValue: Story = {
  args: {value: null, onChange: () => {}},
  render: () => <StateWrapper initialValue={today('UTC')} />,
}

export const CustomPlaceholder: Story = {
  args: {value: null, onChange: () => {}},
  render: () => <StateWrapper initialValue={null} placeholder="Select a date..." />,
}

export const SpecificDate: Story = {
  args: {value: null, onChange: () => {}},
  render: () => <StateWrapper initialValue={new CalendarDate(2025, 8, 15)} />,
}

function RangeStateWrapper({
  initialValue,
  ...props
}: Omit<React.ComponentProps<typeof RangeDatePicker>, 'value' | 'onChange'> & {initialValue: DateRangeType}) {
  const [value, setValue] = React.useState<DateRangeType>(initialValue)
  return <RangeDatePicker {...props} value={value} onChange={setValue} />
}

const now = today('UTC')

export const Range: StoryObj<typeof RangeDatePicker> = {
  args: {value: null, onChange: () => {}},
  render: () => <RangeStateWrapper initialValue={null} />,
}

export const RangeWithValue: StoryObj<typeof RangeDatePicker> = {
  args: {value: null, onChange: () => {}},
  render: () => (
    <RangeStateWrapper
      initialValue={{
        start: new CalendarDate(now.year, now.month, 5),
        end: new CalendarDate(now.year, now.month, 15),
      }}
    />
  ),
}

export const RangeCustomPlaceholder: StoryObj<typeof RangeDatePicker> = {
  args: {value: null, onChange: () => {}},
  render: () => <RangeStateWrapper initialValue={null} placeholder="Choose start and end dates..." />,
}
