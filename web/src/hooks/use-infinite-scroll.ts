import {useEffect, useEffectEvent, useRef} from 'react'

interface InfiniteScrollOptions {
  /** False while a page is loading or when everything is loaded. */
  enabled: boolean
  onLoadMore: () => void
  /** How far before the end of the list the next page starts loading. */
  threshold?: string
}

/**
 * Calls `onLoadMore` when a sentinel at the end of a scroll container comes near the viewport. Attach `rootRef` to
 * the scrolling element and `sentinelRef` to an element after the last item. The observer is recreated whenever
 * `enabled` turns true, so a sentinel that stays visible after a short page keeps loading until the list fills up.
 */
export function useInfiniteScroll({enabled, onLoadMore, threshold = '400px'}: InfiniteScrollOptions) {
  const rootRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const loadMore = useEffectEvent(onLoadMore)

  useEffect(() => {
    if (!enabled || !sentinelRef.current) return

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) loadMore()
      },
      {root: rootRef.current, rootMargin: `0px 0px ${threshold} 0px`}
    )
    observer.observe(sentinelRef.current)
    return () => observer.disconnect()
  }, [enabled, threshold])

  return {rootRef, sentinelRef}
}
