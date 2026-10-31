import {Separator as SeparatorPrimitive, type SeparatorProps} from 'react-aria-components'

import {cn} from '#/lib/utils.ts'

function Separator({className, orientation = 'horizontal', ...props}: SeparatorProps & {className?: string}) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        'bg-border shrink-0',
        orientation === 'horizontal' ? 'h-px w-full' : 'w-px self-stretch',
        className
      )}
      {...props}
    />
  )
}

export {Separator}
