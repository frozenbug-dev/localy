import {defaultKeymap, history, historyKeymap} from '@codemirror/commands'
import {EditorSelection, EditorState, Prec, StateField} from '@codemirror/state'
import {Decoration, EditorView, keymap, placeholder as placeholderExtension, type DecorationSet} from '@codemirror/view'
import {useEffect, useEffectEvent, useRef, type ComponentProps} from 'react'
import {cn} from 'tailwind-variants'

import {icuMessageClassName, icuTokenClassName} from '#/lib/icu/icu-token-styles'
import {tokenizeIcuMessage, type IcuTokenKind} from '#/lib/icu/tokenize-icu-message'

interface IcuEditorProps extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange' | 'onBlur'> {
  /** Only read on mount: the editor owns its document afterwards. */
  defaultValue: string
  'aria-label': string
  autoFocus?: boolean
  placeholder?: string
  onChange?: (value: string) => void
  /** Mod+Enter. */
  onSubmit?: () => void
  /** Escape. */
  onCancel?: () => void
  onBlur?: () => void
}

/** Multi-line editor for ICU MessageFormat strings with syntax highlighting. */
export function IcuEditor({
  defaultValue,
  'aria-label': ariaLabel,
  autoFocus = false,
  placeholder,
  onChange,
  onSubmit,
  onCancel,
  onBlur,
  className,
  ...props
}: IcuEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const handleChange = useEffectEvent((value: string) => onChange?.(value))
  const handleSubmit = useEffectEvent(() => onSubmit?.())
  const handleCancel = useEffectEvent(() => onCancel?.())
  const handleBlur = useEffectEvent(() => onBlur?.())

  useEffect(() => {
    if (!containerRef.current) return

    // Removing a focused editor fires `blur` (StrictMode remounts do this on open); that isn't the user leaving.
    let isDestroying = false
    const view = new EditorView({
      parent: containerRef.current,
      state: EditorState.create({
        doc: defaultValue,
        selection: EditorSelection.cursor(defaultValue.length),
        extensions: [
          history(),
          // Runs before every keymap: once a keymap handles a key (e.g. Mod-Enter), later handlers are skipped.
          Prec.highest(
            EditorView.domEventHandlers({
              // Keystrokes in the editor must not reach the surrounding grid or form (navigation, double submits).
              keydown: event => event.stopPropagation(),
            })
          ),
          Prec.highest(
            keymap.of([
              {key: 'Mod-Enter', run: runAndConsume(handleSubmit)},
              {key: 'Escape', run: runAndConsume(handleCancel)},
            ])
          ),
          keymap.of([...defaultKeymap, ...historyKeymap]),
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({'aria-label': ariaLabel}),
          EditorView.updateListener.of(update => {
            if (update.docChanged) handleChange(update.state.doc.toString())
          }),
          EditorView.domEventHandlers({
            blur: () => {
              if (!isDestroying) handleBlur()
            },
          }),
          icuHighlighting,
          editorTheme,
          placeholder ? placeholderExtension(placeholder) : [],
        ],
      }),
    })
    if (autoFocus) view.focus()

    return () => {
      isDestroying = true
      view.destroy()
    }
    // The editor is created once; `defaultValue`, `ariaLabel`, `autoFocus` and `placeholder` are only read on mount.
  }, [])

  return <div ref={containerRef} className={cn(icuMessageClassName, className)} {...props} />
}

function runAndConsume(callback: () => void) {
  return () => {
    callback()
    return true
  }
}

const markByTokenKind = Object.fromEntries(
  Object.entries(icuTokenClassName).map(([kind, className]) => [kind, Decoration.mark({class: className})])
) as Record<IcuTokenKind, Decoration>

const icuHighlighting = StateField.define<DecorationSet>({
  create: state => buildIcuDecorations(state.doc.toString()),
  update: (decorations, transaction) =>
    transaction.docChanged ? buildIcuDecorations(transaction.newDoc.toString()) : decorations,
  provide: field => EditorView.decorations.from(field),
})

function buildIcuDecorations(message: string): DecorationSet {
  const ranges = tokenizeIcuMessage(message)
    .filter(token => token.kind !== 'text' && token.to > token.from)
    .map(token => markByTokenKind[token.kind].range(token.from, token.to))
  return Decoration.set(ranges)
}

/** Lets the container's classes control font, padding and colors, like a plain textarea. */
const editorTheme = EditorView.theme({
  '&': {backgroundColor: 'transparent', color: 'inherit'},
  '&.cm-focused': {outline: 'none'},
  '.cm-scroller': {fontFamily: 'inherit', lineHeight: 'inherit', overflow: 'visible'},
  '.cm-content': {padding: '0', caretColor: 'currentColor'},
  '.cm-line': {padding: '0'},
  '.cm-cursor': {borderLeftColor: 'currentColor'},
  '.cm-placeholder': {color: 'var(--color-muted-foreground)'},
})
