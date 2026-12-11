import {useQuery} from '@rocicorp/zero/react'
import {queries} from 'server/zero/queries'

/** A faded dot while the queue has translations the user can review. */
export function TranslationQueueIndicator() {
  const [unverified] = useQuery(queries.translationQueries.firstReviewable())
  if (!unverified) return null

  return (
    <span className="bg-muted-foreground/50 mr-1 size-1.5 rounded-full">
      <span className="sr-only">Has translations to review</span>
    </span>
  )
}
