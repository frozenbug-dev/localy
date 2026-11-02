import {ArrowUp02Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useRouteContext} from '@tanstack/react-router'
import {useState, type KeyboardEvent, type PropsWithChildren} from 'react'
import {TextArea} from 'react-aria-components'
import {cn} from 'tailwind-variants'

import {AnimatedHeight} from '#/components/blocks/animated-height'
import {UserAvatar} from '#/components/blocks/user-avatar'
import {Button} from '#/components/ui/button'

interface CommentComposerProps {
  placeholder: string
  /** Names the send button for screen readers, e.g. "Reply". */
  submitLabel: string
  autoFocus?: boolean
  /** Resolves to `true` once the comment was saved, which clears the draft. */
  onSubmit: (body: string) => Promise<boolean>
}

/**
 * A single-line comment input that grows with its content, next to the current user's avatar. Enter sends,
 * Shift+Enter adds a line.
 */
export function CommentComposer({placeholder, submitLabel, autoFocus, onSubmit}: CommentComposerProps) {
  const {session} = useRouteContext({from: '/$workspace'})
  const [draft, setDraft] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const canSubmit = draft.trim() !== '' && !isSubmitting

  async function submit() {
    if (!canSubmit) return
    setIsSubmitting(true)
    const saved = await onSubmit(draft.trim())
    setIsSubmitting(false)
    if (saved) setDraft('')
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    void submit()
  }

  return (
    <div className="flex items-end gap-2 px-3 py-2.5">
      <LineAligned className="self-start">
        <UserAvatar user={session.user} />
      </LineAligned>
      {/* The input resizes instantly; animating its wrapper also glides the bottom-aligned send button along. */}
      <AnimatedHeight className="min-w-0 flex-1">
        <TextArea
          aria-label={placeholder}
          placeholder={placeholder}
          autoFocus={autoFocus}
          rows={1}
          value={draft}
          onChange={event => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          className="placeholder:text-muted-foreground field-sizing-content block max-h-32 w-full resize-none bg-transparent py-1 text-sm/5 outline-none"
        />
      </AnimatedHeight>
      <LineAligned>
        <Button
          aria-label={submitLabel}
          size="icon-xs"
          rounded
          className="size-6"
          disabled={!canSubmit}
          isPending={isSubmitting}
          onPress={() => void submit()}
        >
          <HugeiconsIcon icon={ArrowUp02Icon} className="size-3.5" />
        </Button>
      </LineAligned>
    </div>
  )
}

/**
 * Centers its content on one line of the input (20px line height plus `py-1`). The row aligns to the bottom, so this
 * follows the last line as the input grows, unless `self-start` pins it to the first.
 */
function LineAligned({className, children}: PropsWithChildren<{className?: string}>) {
  return <div className={cn('flex h-7 shrink-0 items-center', className)}>{children}</div>
}
