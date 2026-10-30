import {CalendarDate, getLocalTimeZone, today} from '@internationalized/date'
import type {Meta, StoryObj} from '@storybook/tanstack-react'

import {Calendar, RangeCalendar} from './calendar'

const meta = {
  title: 'UI/Calendar',
  component: Calendar,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Calendar>

export default meta
type Story = StoryObj<typeof meta>

const now = today(getLocalTimeZone())

export const Default: Story = {
  render: () => <Calendar />,
}

export const WithDefaultValue: Story = {
  render: () => <Calendar defaultValue={new CalendarDate(now.year, now.month, 15)} />,
}

export const MultiMonth: Story = {
  render: () => <Calendar numberOfMonths={2} />,
}

export const ThreeMonths: Story = {
  render: () => <Calendar numberOfMonths={3} />,
}

export const Dropdown: Story = {
  render: () => <Calendar captionLayout="dropdown" />,
}

export const DropdownMultiMonth: Story = {
  render: () => <Calendar captionLayout="dropdown" numberOfMonths={2} />,
}

export const WithWeekNumbers: Story = {
  render: () => <Calendar showWeekNumber />,
}

export const WithMinMax: Story = {
  render: () => (
    <Calendar
      minValue={new CalendarDate(now.year, now.month, 1)}
      maxValue={new CalendarDate(now.year, now.month + 2, 15)}
    />
  ),
}

export const Range: Story = {
  render: () => (
    <RangeCalendar
      defaultValue={{
        start: new CalendarDate(now.year, now.month, 5),
        end: new CalendarDate(now.year, now.month, 15),
      }}
    />
  ),
}

export const RangeMultiMonth: Story = {
  render: () => (
    <RangeCalendar
      numberOfMonths={2}
      defaultValue={{
        start: new CalendarDate(now.year, now.month, 5),
        end: new CalendarDate(now.year, now.month + 1, 10),
      }}
    />
  ),
}

export const RangeWithWeekNumbers: Story = {
  render: () => (
    <RangeCalendar
      showWeekNumber
      defaultValue={{
        start: new CalendarDate(now.year, now.month, 5),
        end: new CalendarDate(now.year, now.month, 15),
      }}
    />
  ),
}
