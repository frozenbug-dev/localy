import {TranslateIcon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'

/** The Localy logo: a translate glyph on a primary tile, next to the name. */
export function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2 text-base font-semibold tracking-tight">
      <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <HugeiconsIcon icon={TranslateIcon} strokeWidth={2} className="size-4" />
      </span>
      Localy
    </span>
  )
}
