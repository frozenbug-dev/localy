import {useQuery} from '@rocicorp/zero/react'
import {queries} from 'server/zero/queries'

/** A faded dot while the queue has translations the user can fill in. */
export function TranslationQueueIndicator() {
  const [untranslated] = useQuery(queries.translationQueries.firstTranslatable())
  if (!untranslated) return null

  return (
    <span className="bg-muted-foreground/50 mr-1 size-1.5 rounded-full">
      <span className="sr-only">Has missing translations</span>
    </span>
  )
}
