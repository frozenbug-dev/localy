import type {ComponentProps} from 'react'

import {cn} from '#/lib/utils.ts'

/** Native scrolling with a thin, themed scrollbar (`scrollbar-thin` in styles.css); no JS needed. */
function ScrollArea({className, children, ...props}: ComponentProps<'div'>) {
  return (
    <div
      data-slot="scroll-area"
      className={cn(
        'scrollbar-thin focus-visible:ring-ring/50 relative overflow-auto rounded-[inherit] outline-none focus-visible:ring-[3px]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export {ScrollArea}
