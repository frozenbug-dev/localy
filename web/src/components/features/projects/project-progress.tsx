import {cn} from 'tailwind-variants'

import {Hint} from '#/components/blocks/hint'

interface ProjectProgressProps {
  keyCount: number | null
  translationCount: number | null
  languageCount: number
}

/** Share of key × language cells that have a translation, as a small bar and percentage. */
export function ProjectProgress({keyCount, translationCount, languageCount}: ProjectProgressProps) {
  const keys = keyCount ?? 0
  const translations = translationCount ?? 0
  const totalCells = keys * languageCount
  if (totalCells === 0) return <span className="w-24 text-right">No keys</span>

  const percentage = Math.min(100, Math.round((translations / totalCells) * 100))
  const label = `${translations.toLocaleString()} of ${totalCells.toLocaleString()} translated · ${keys.toLocaleString()} keys × ${languageCount} languages`

  return (
    <Hint label={label}>
      <span className="flex w-24 items-center gap-2" aria-label={`${percentage}% translated`}>
        <span className="bg-muted h-1.5 flex-1 overflow-hidden rounded-full">
          <span
            className={cn('block h-full rounded-full', percentage === 100 ? 'bg-emerald-500' : 'bg-primary')}
            style={{width: `${percentage}%`}}
          />
        </span>
        <span className="text-foreground w-8 text-right tabular-nums">{percentage}%</span>
      </span>
    </Hint>
  )
}
