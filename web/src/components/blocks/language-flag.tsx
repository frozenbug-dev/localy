import 'flag-icons/css/flag-icons.min.css'
import {Globe02Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {cn} from 'tailwind-variants'

import {describeLocale} from '#/lib/locales'

/**
 * The flag of a locale's region (`en-GB` → GB, `en` → its likely region, US). Areas without a
 * country flag, like `es-419` (Latin America), get a globe instead.
 */
export function LanguageFlag({code, className}: {code: string; className?: string}) {
  const region = describeLocale(code)?.region

  if (!region || !/^[A-Z]{2}$/.test(region)) {
    return (
      <HugeiconsIcon
        icon={Globe02Icon}
        aria-hidden
        className={cn('size-4 shrink-0 text-muted-foreground', className)}
      />
    )
  }

  // flag-icons sizes flags in em (4:3), so the font size sets a 16×12px flag. `bg-muted` shows as a
  // neutral box for the few regions it has no flag for.
  return (
    <span
      aria-hidden
      className={cn(
        `fi fi-${region.toLowerCase()}`,
        'shrink-0 rounded-[2px] bg-muted text-[12px] shadow-[0_0_0_1px] shadow-foreground/10',
        className
      )}
    />
  )
}
