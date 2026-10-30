'use client'

import {getLocalTimeZone, type CalendarDate} from '@internationalized/date'
import {ChevronDownIcon} from 'lucide-react'
import {cn} from 'tailwind-variants'

import {Button} from '../ui/button'
import {Calendar, RangeCalendar} from '../ui/calendar'
import {Popover, PopoverTrigger} from '../ui/popover'

interface DatePickerProps {
  value: CalendarDate | null
  onChange: (date: CalendarDate | null) => void
  placeholder?: string
  className?: string
  ['data-slot']?: string
}

function DatePicker({value, onChange, placeholder = 'Pick a date', className, ...props}: DatePickerProps) {
  return (
    <PopoverTrigger>
      <Button
        variant="outline"
        data-empty={!value}
        className={cn('justify-between text-left font-normal', 'data-[empty=true]:text-muted-foreground', className)}
        {...props}
      >
        {value ? value.toDate(getLocalTimeZone()).toLocaleDateString(undefined, {dateStyle: 'long'}) : placeholder}
        <ChevronDownIcon data-icon="inline-end" />
      </Button>
      <Popover className="w-auto p-0" placement="bottom start">
        <Calendar value={value} onChange={onChange} />
      </Popover>
    </PopoverTrigger>
  )
}

function formatDate(date: CalendarDate) {
  return date.toDate(getLocalTimeZone()).toLocaleDateString(undefined, {dateStyle: 'medium'})
}

type DateRange = {start: CalendarDate; end: CalendarDate} | null

interface RangeDatePickerProps {
  value: DateRange
  onChange: (range: DateRange) => void
  placeholder?: string
  className?: string
  ['data-slot']?: string
}

function RangeDatePicker({
  value,
  onChange,
  placeholder = 'Pick a date range',
  className,
  ...props
}: RangeDatePickerProps) {
  const displayText = value ? `${formatDate(value.start)} – ${formatDate(value.end)}` : placeholder

  return (
    <PopoverTrigger>
      <Button
        variant="outline"
        data-empty={!value}
        className={cn('justify-between text-left font-normal', 'data-[empty=true]:text-muted-foreground', className)}
        {...props}
      >
        {displayText}
        <ChevronDownIcon data-icon="inline-end" />
      </Button>
      <Popover className="w-auto p-0" placement="bottom start">
        <RangeCalendar value={value} onChange={onChange} />
      </Popover>
    </PopoverTrigger>
  )
}

export {DatePicker, RangeDatePicker}
