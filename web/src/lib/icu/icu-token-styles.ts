import type {IcuTokenKind} from './tokenize-icu-message'

/**
 * Shared by the read-only display and the editor so a cell doesn't shift when it switches to editing. Ligatures
 * are off because translations are prose: `->` or `!=` should render exactly as typed.
 */
export const icuMessageClassName = 'font-mono [font-variant-ligatures:none]'

export const icuTokenClassName: Record<IcuTokenKind, string> = {
  text: '',
  optionText: 'text-icu-option-text',
  punctuation: 'text-muted-foreground',
  argument: 'text-icu-argument bg-icu-argument-surface rounded-sm',
  argumentType: 'text-icu-keyword',
  argumentStyle: 'text-icu-keyword italic',
  selector: 'text-icu-selector',
  pound: 'text-icu-argument bg-icu-argument-surface rounded-sm font-semibold',
  escape: 'text-muted-foreground italic',
  tag: 'text-icu-tag',
  error: 'text-destructive underline decoration-wavy decoration-from-font',
}
