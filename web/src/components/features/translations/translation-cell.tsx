import {LockedIcon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import type {RowKey} from '@rocicorp/zero-virtual/react'
import {AnimatePresence, motion, useReducedMotion} from 'motion/react'
import {useTheme} from 'next-themes'
import {useRef, useState, type KeyboardEvent, type PropsWithChildren} from 'react'
import type {Language, TranslationKey} from 'server/zero/schema'
import {cn} from 'tailwind-variants'
import {uuidv7} from 'uuidv7'

import {Hint} from '#/components/blocks/hint'
import {IcuEditor} from '#/components/blocks/icu-editor'
import {IcuMessage} from '#/components/blocks/icu-message'
import {resizeTransitionFor} from '#/lib/motion'
import {useZero} from '#/lib/zero/use-zero'

import {CellComments} from '../comments/cell-comments'
import {hasOpenThreadIn} from '../comments/comments-popover'
import {CellVerification, showsVerifiedCheck} from './cell-verification'
import {cellInputClassName, floatingEditorClassName} from './grid-cell-styles'
import {gridCellAttributes} from './use-grid-keyboard-navigation'

interface TranslationCellProps {
  translationKey: TranslationKey
  language: Language
  readOnly: boolean
  /** Whether the user may mark the translation verified or unverified (everyone but viewers). */
  canVerify: boolean
  rowKey: RowKey
  column: number
}

export function TranslationCell({translationKey, language, readOnly, canVerify, rowKey, column}: TranslationCellProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [cellHeight, setCellHeight] = useState(0)
  const cellRef = useRef<HTMLDivElement>(null)
  const translation = translationKey.translations.find(item => item.languageId === language.id)
  // Untranslated keys have a row with a null value.
  const value = translation?.value ?? null

  function startEditing() {
    if (readOnly) return
    setCellHeight(cellRef.current?.offsetHeight ?? 0)
    setIsEditing(true)
  }

  function stopEditing({restoreFocus}: CloseOptions) {
    setIsEditing(false)
    // The cell is where the editor was, so focusing it must never scroll the grid.
    if (restoreFocus) requestAnimationFrame(() => cellRef.current?.focus({preventScroll: true}))
  }

  function onCellKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Enter' || event.target !== event.currentTarget) return
    event.preventDefault()
    startEditing()
  }

  return (
    <div
      ref={cellRef}
      {...gridCellAttributes(rowKey, column)}
      aria-readonly={readOnly}
      onClick={startEditing}
      onKeyDown={onCellKeyDown}
      className={cn(
        'group/cell focus-within:ring-ring/60 relative min-w-0 border-l px-3 py-2 outline-none focus-within:ring-2 focus-within:ring-inset',
        readOnly ? 'cursor-default' : 'hover:bg-muted/40 cursor-text',
        // Missing translations get a faint tint so gaps stand out while scanning a column.
        value === null && 'bg-muted/25',
        // Keeps the text clear of the always-shown icons in the top-right corner: the check, and the lock if read-only.
        showsVerifiedCheck(translation, language) && (readOnly ? 'pr-14' : 'pr-8')
      )}
    >
      {value !== null ? (
        <IcuMessage value={value} className="line-clamp-3 break-words whitespace-pre-wrap" />
      ) : (
        <span className="text-muted-foreground/70 text-xs">Missing</span>
      )}
      <div className="absolute top-0 right-0 flex">
        <CellComments
          keyId={translationKey.id}
          languageId={language.id}
          label={`${translationKey.name} in ${language.name}`}
          hasOpenThread={hasOpenThreadIn(translationKey, language.id)}
        />
        {readOnly && <ReadOnlyLock />}
        {/* Rightmost, as the verified check is always shown; the cell's right padding keeps text clear of it. */}
        <CellVerification translation={translation} language={language} canVerify={canVerify} />
      </div>
      <AnimatePresence>
        {isEditing && (
          <FloatingEditor cellHeight={cellHeight}>
            <TranslationEditor
              translationKey={translationKey}
              language={language}
              initialValue={value ?? ''}
              translationId={translation?.id}
              onDone={stopEditing}
            />
          </FloatingEditor>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Marks a cell the user can't edit; out of the tab order, since the cell itself is `aria-readonly`. */
function ReadOnlyLock() {
  return (
    <Hint label="You can't edit this language">
      <span role="img" aria-label="Read-only" tabIndex={-1} className="flex p-1.5">
        <HugeiconsIcon icon={LockedIcon} className="text-muted-foreground/70 size-3.5" />
      </span>
    </Hint>
  )
}

/** Morphs from the cell's size to the editor's content height (and back when it closes). */
function FloatingEditor({cellHeight, children}: PropsWithChildren<{cellHeight: number}>) {
  const prefersReducedMotion = useReducedMotion()
  const {resolvedTheme} = useTheme()
  // Animated inline (so not a CSS variable); dark mode needs a much stronger shadow to read.
  const shadowOpacity = resolvedTheme === 'dark' ? 0.6 : 0.12
  const collapsed = {height: cellHeight, boxShadow: '0 8px 24px rgb(0 0 0 / 0)'}
  const expanded = {height: 'auto', boxShadow: `0 8px 24px rgb(0 0 0 / ${shadowOpacity})`}

  return (
    <motion.div
      className={floatingEditorClassName}
      initial={collapsed}
      animate={expanded}
      exit={collapsed}
      transition={resizeTransitionFor(prefersReducedMotion)}
    >
      {children}
    </motion.div>
  )
}

interface TranslationEditorProps {
  translationKey: TranslationKey
  language: Language
  initialValue: string
  translationId: string | undefined
  onDone: (options: CloseOptions) => void
}

interface CloseOptions {
  /**
   * Back to the cell after closing from the keyboard (so arrow keys keep navigating), but not after a blur: focus
   * already moved where the user clicked, and pulling it back would scroll to this cell.
   */
  restoreFocus: boolean
}

function TranslationEditor({translationKey, language, initialValue, translationId, onDone}: TranslationEditorProps) {
  const {mutators, attemptMutation} = useZero()
  const [draft, setDraft] = useState(initialValue)
  const isFinished = useRef(false)

  function saveAndClose(options: CloseOptions) {
    if (isFinished.current) return

    if (draft !== initialValue) {
      void attemptMutation(
        mutators.translations.set({
          id: translationId ?? uuidv7(),
          keyId: translationKey.id,
          languageId: language.id,
          value: draft,
          source: 'table',
        }),
        async () => undefined
      )
    }
    close(options)
  }

  function close(options: CloseOptions) {
    if (isFinished.current) return
    isFinished.current = true
    onDone(options)
  }

  return (
    <IcuEditor
      autoFocus
      aria-label={`${translationKey.name} in ${language.name}`}
      defaultValue={initialValue}
      onChange={setDraft}
      onSubmit={() => saveAndClose({restoreFocus: true})}
      onCancel={() => close({restoreFocus: true})}
      onBlur={() => saveAndClose({restoreFocus: false})}
      onClick={event => event.stopPropagation()}
      className={cn(cellInputClassName, 'scrollbar-none max-h-80 overflow-y-auto')}
    />
  )
}
