import {createFileRoute} from '@tanstack/react-router'
import * as z from 'zod'

import {TranslationQueuePage} from '#/components/features/translation-queue/translation-queue-page'

const TranslationQueueSearch = z.object({
  project: z.string().optional().catch(undefined),
  langs: z.array(z.string()).optional().catch(undefined),
})

export type TranslationQueueSearch = z.infer<typeof TranslationQueueSearch>

export const Route = createFileRoute('/$workspace/queue')({
  validateSearch: TranslationQueueSearch,
  component: TranslationQueuePage,
})
