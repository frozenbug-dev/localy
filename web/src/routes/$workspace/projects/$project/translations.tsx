import {createFileRoute} from '@tanstack/react-router'
import {NamespaceFilter} from 'server/zero/queries'
import * as z from 'zod'

import {TranslationsPage} from '#/components/features/translations/translations-page'

const TranslationsSearch = z.object({
  ns: NamespaceFilter.optional().catch(undefined),
  q: z.string().optional().catch(undefined),
  langs: z.array(z.string()).optional().catch(undefined),
})

export type TranslationsSearch = z.infer<typeof TranslationsSearch>

export const Route = createFileRoute('/$workspace/projects/$project/translations')({
  validateSearch: TranslationsSearch,
  component: TranslationsPage,
})
