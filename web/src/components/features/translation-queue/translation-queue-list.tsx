import {CheckmarkCircle02Icon} from '@hugeicons/core-free-icons'
import {AnimatePresence, motion, useReducedMotion, type TargetAndTransition} from 'motion/react'

import {EmptyState} from '#/components/blocks/empty-state'
import {Spinner} from '#/components/ui/spinner'
import {useInfiniteScroll} from '#/hooks/use-infinite-scroll'

import {QueueItem} from './queue-item'
import type {QueueItem as QueueItemData} from './use-translation-queue'

/** Applied items first fade out in place, then collapse, so the items below never jump. */
const fadeThenCollapse: TargetAndTransition = {
  opacity: 0,
  height: 0,
  transition: {
    opacity: {duration: 0.2, ease: 'easeOut'},
    height: {delay: 0.25, duration: 0.2, ease: 'easeInOut'},
  },
}

interface TranslationQueueListProps {
  items: readonly QueueItemData[]
  isLoading: boolean
  isLoadingMore: boolean
  hasMore: boolean
  onLoadMore: () => void
}

export function TranslationQueueList({
  items,
  isLoading,
  isLoadingMore,
  hasMore,
  onLoadMore,
}: TranslationQueueListProps) {
  const prefersReducedMotion = useReducedMotion()
  const {rootRef, sentinelRef} = useInfiniteScroll({enabled: hasMore && !isLoadingMore, onLoadMore})

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Spinner />
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={CheckmarkCircle02Icon}
        title="All caught up"
        description="There are no missing translations in these languages."
        className="flex-1"
      />
    )
  }

  function focusItemAfter(itemId: string) {
    const nextItem = items[items.findIndex(item => item.translationId === itemId) + 1]
    if (!nextItem) return
    // The next item's editor, if the user may translate it; keeps a keyboard-only flow going.
    requestAnimationFrame(() =>
      document
        .querySelector<HTMLElement>(`[data-queue-item="${nextItem.translationId}"] [contenteditable="true"]`)
        ?.focus()
    )
  }

  return (
    <div ref={rootRef} className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-3xl p-4">
        <AnimatePresence initial={false}>
          {items.map(item => (
            <motion.div
              key={item.translationId}
              className="overflow-hidden"
              exit={prefersReducedMotion ? {opacity: 0, height: 0, transition: {duration: 0}} : fadeThenCollapse}
            >
              <div className="pb-3">
                <QueueItem item={item} onApplied={() => focusItemAfter(item.translationId)} />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        <div ref={sentinelRef} aria-hidden />
        {isLoadingMore && (
          <div className="flex justify-center py-2">
            <Spinner />
          </div>
        )}
      </div>
    </div>
  )
}
