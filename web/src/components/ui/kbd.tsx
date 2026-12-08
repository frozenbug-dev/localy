import {formatForDisplay, type DisplayHotkey} from '@tanstack/react-hotkeys'
import type {ComponentProps} from 'react'
import {cn} from 'tailwind-variants'

interface KbdProps extends Omit<ComponentProps<'kbd'>, 'children'> {
  /** A TanStack hotkey such as `C` or `Mod+Enter`, shown with the platform's symbols (⌘ on Mac, Ctrl elsewhere). */
  hotkey: DisplayHotkey
}

/**
 * Keyboard shortcut hint, e.g. inside a button. The chip is tinted from the surrounding text color, so it works on
 * any background (white-on-primary buttons, muted inputs).
 */
export function Kbd({hotkey, className, ...props}: KbdProps) {
  return (
    <kbd
      className={cn(
        'inline-flex h-4 min-w-4 items-center justify-center rounded-sm bg-current/15 px-1 font-sans text-[10px] leading-none',
        className
      )}
      {...props}
    >
      {formatForDisplay(hotkey)}
    </kbd>
  )
}
