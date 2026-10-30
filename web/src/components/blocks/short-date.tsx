import {Hint} from './hint'

const shortDate = new Intl.DateTimeFormat('en-GB', {day: 'numeric', month: 'short'})
const shortDateWithYear = new Intl.DateTimeFormat('en-GB', {day: 'numeric', month: 'short', year: 'numeric'})
const fullDate = new Intl.DateTimeFormat(undefined, {dateStyle: 'long', timeStyle: 'short'})

/** "15 Oct" (with the year when it isn't the current one); the full date and time on hover. */
export function ShortDate({value, className}: {value: number | Date | null | undefined; className?: string}) {
  if (value === undefined || value === null) return null

  const date = new Date(value)
  const isThisYear = date.getFullYear() === new Date().getFullYear()

  return (
    <Hint label={fullDate.format(date)}>
      <time dateTime={date.toISOString()} className={className ?? 'w-12 text-right tabular-nums'}>
        {(isThisYear ? shortDate : shortDateWithYear).format(date)}
      </time>
    </Hint>
  )
}
