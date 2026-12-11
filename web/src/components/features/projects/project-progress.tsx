import {useQuery} from '@rocicorp/zero/react'
import {useMemo} from 'react'
import {queries} from 'server/zero/queries'
import {translationProgress, type ProjectListItem, type TranslationProgress} from 'server/zero/schema'
import {cn} from 'tailwind-variants'

import {Hint} from '#/components/blocks/hint'

/**
 * Progress of every project the user can see, from Zero count aggregates: only the numbers sync, never the
 * translation rows. Returns a lookup, `null` for projects with nothing to translate.
 */
export function useProjectProgress() {
  const [translatedRows] = useQuery(queries.translationQueries.countTranslatedByProject())
  const [verifiedRows] = useQuery(queries.translationQueries.countVerifiedByProject())

  return useMemo(() => {
    const translatedByProject = new Map(translatedRows.map(row => [row.projectId, row.count]))
    const verifiedByProject = new Map(verifiedRows.map(row => [row.projectId, row.count]))

    return (project: ProjectListItem) =>
      translationProgress({
        keyCount: project.keyCount,
        languages: project.languages,
        translatedCount: translatedByProject.get(project.id) ?? 0,
        verifiedCount: verifiedByProject.get(project.id) ?? 0,
      })
  }, [translatedRows, verifiedRows])
}

/**
 * A bar of the key × non-base-language cells, verified first, then translated but not yet verified, with the
 * translated share as a percentage. The base language is the source text, so it isn't counted.
 */
export function ProjectProgress({progress}: {progress: TranslationProgress | null}) {
  if (!progress) return <span className="w-24 text-right">Nothing to translate</span>

  const {totalCells, translatedCount, verifiedCount, translatedPercent, verifiedPercent} = progress
  const label = [
    `${translatedCount.toLocaleString()} of ${totalCells.toLocaleString()} translated`,
    `${verifiedCount.toLocaleString()} verified`,
  ].join(' · ')

  return (
    <Hint label={label}>
      <span
        className="flex w-24 items-center gap-2"
        aria-label={`${translatedPercent}% translated, ${verifiedPercent}% verified`}
      >
        <span className="bg-muted flex h-1.5 flex-1 overflow-hidden rounded-full">
          <span
            className={cn('h-full', verifiedPercent === 100 ? 'bg-emerald-500' : 'bg-primary')}
            style={{width: `${verifiedPercent}%`}}
          />
          <span className="bg-primary/35 h-full" style={{width: `${translatedPercent - verifiedPercent}%`}} />
        </span>
        <span className="text-foreground w-8 text-right tabular-nums">{translatedPercent}%</span>
      </span>
    </Hint>
  )
}
