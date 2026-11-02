import {useRef, type ReactElement} from 'react'
import {Dialog, type PopoverProps} from 'react-aria-components'
import {queries} from 'server/zero/queries'
import type {TranslationKey} from 'server/zero/schema'
import {cn} from 'tailwind-variants'

import {Popover, PopoverTrigger} from '#/components/ui/popover'
import {useZero} from '#/lib/zero/use-zero'

import {CommentThreads} from './comment-threads'

interface CommentsPopoverProps {
  keyId: string
  languageId: string
  /** Describes the commented translation to screen readers, e.g. "home.title in German". */
  label: string
  placement?: PopoverProps['placement']
  /** The button that opens the comments. */
  children: ReactElement
}

/** The comments of a key's translation in a language, opened from `children`. */
export function CommentsPopover({keyId, languageId, label, placement = 'bottom end', children}: CommentsPopoverProps) {
  const preloadComments = usePreloadComments({keyId, languageId})

  return (
    <PopoverTrigger>
      <span className="contents" onPointerEnter={preloadComments} onFocus={preloadComments}>
        {children}
      </span>
      <Popover placement={placement} className="w-80 gap-0 overflow-hidden p-0">
        <Dialog aria-label={`Comments on ${label}`} className="outline-none">
          <CommentThreads keyId={keyId} languageId={languageId} />
        </Dialog>
      </Popover>
    </PopoverTrigger>
  )
}

/** Marks a translation with an open thread. Grows when its button (a `group/comments`) is hovered or focused. */
export function OpenThreadDot({className}: {className?: string}) {
  return (
    <span
      className={cn(
        'ring-background block size-2 rounded-full bg-yellow-400 ring-2 transition-transform',
        'group-hover/comments:scale-125 group-focus-visible/comments:ring-ring/60 group-focus-visible/comments:scale-125',
        className
      )}
    />
  )
}

/** Whether the key's translation in a language has an open thread; needs the key's `commentThreads` loaded. */
export function hasOpenThreadIn(translationKey: TranslationKey, languageId: string) {
  return translationKey.commentThreads?.some(thread => thread.languageId === languageId) ?? false
}

export function commentsButtonLabel(label: string, hasOpenThread: boolean) {
  return hasOpenThread ? `Comments on ${label}` : `Comment on ${label}`
}

/**
 * Starts loading the comments when the trigger is hovered or focused, so the popover usually opens with them already
 * there. A popover that opens while loading and then grows can flip above its trigger mid-animation.
 */
function usePreloadComments({keyId, languageId}: {keyId: string; languageId: string}) {
  const {z} = useZero()
  const isPreloaded = useRef(false)

  return () => {
    if (isPreloaded.current) return
    isPreloaded.current = true
    z.preload(queries.commentQueries.listThreads({keyId, languageId}), {ttl: '5m'})
  }
}
