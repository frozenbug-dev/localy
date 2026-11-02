import type {ComponentProps} from 'react'
import {cn} from 'tailwind-variants'

import {icuMessageClassName, icuTokenClassName} from '#/lib/icu/icu-token-styles'
import {tokenizeIcuMessage} from '#/lib/icu/tokenize-icu-message'

interface IcuMessageProps extends ComponentProps<'p'> {
  value: string
}

/** Read-only ICU MessageFormat text with its syntax highlighted. */
export function IcuMessage({value, className, ...props}: IcuMessageProps) {
  return (
    <p className={cn(icuMessageClassName, className)} {...props}>
      {tokenizeIcuMessage(value).map(token => (
        <span key={token.from} className={icuTokenClassName[token.kind] || undefined}>
          {value.slice(token.from, token.to)}
        </span>
      ))}
    </p>
  )
}
