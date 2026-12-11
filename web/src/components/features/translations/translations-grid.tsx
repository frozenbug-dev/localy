import {Search01Icon} from '@hugeicons/core-free-icons'
import {
  rowAttributes,
  useHistoryScrollState,
  useZeroVirtualizer,
  type GetPageQueryOptions,
  type GetSingleQueryOptions,
} from '@rocicorp/zero-virtual/react'
import {matchesKeyboardEvent} from '@tanstack/react-hotkeys'
import {useCallback, useMemo, useRef, type CSSProperties, type KeyboardEvent} from 'react'
import {queries, type KeyStart} from 'server/zero/queries'
import type {Language, TranslationKey} from 'server/zero/schema'

import {EmptyState} from '#/components/blocks/empty-state'
import {LanguageFlag} from '#/components/blocks/language-flag'
import {Badge} from '#/components/ui/badge'
import {Skeleton} from '#/components/ui/skeleton'

import {useCurrentProject} from '../projects/current-project'
import {KeyCell} from './key-cell'
import {keyDialog} from './key-dialog'
import {TranslationCell} from './translation-cell'
import {translationHotkeys} from './translation-hotkeys'
import {useGridKeyboardNavigation} from './use-grid-keyboard-navigation'
import {useTranslationsSearch} from './use-translations-search'

/** Height of a single-line row, so the space reserved for unloaded rows matches what they render at. */
const ESTIMATED_ROW_HEIGHT = 45
/** Rows rendered beyond each edge of the viewport (library default is 5), so fast scrolling doesn't show rows popping in. */
const OVERSCAN_ROWS = 20
/** Rows fetched per page (library default 50, server max 200): fewer round trips while scrolling fast. */
const MIN_PAGE_SIZE = 100

/** Opaque (the header is sticky), a shade of muted over the page so it reads as a header band. */
const HEADER_CELL_BACKGROUND = 'bg-[color-mix(in_oklab,var(--color-muted)_60%,var(--color-background))]'

function getRowKey(key: TranslationKey) {
  return key.id
}

function toStartRow(key: TranslationKey): KeyStart {
  return {id: key.id, name: key.name}
}

/**
 * Only the unfiltered list has a known total (a trigger-maintained counter on the project). With it, the scroll area
 * spans the whole list, so fast scrolling lands on unloaded rows instead of a temporary bottom.
 */
function knownKeyCount(projectKeyCount: number | null, search: {ns?: string; q?: string}) {
  return search.ns || search.q ? undefined : (projectKeyCount ?? undefined)
}

function getQueryOptions(settled: boolean) {
  return {ttl: settled ? '5m' : '10s'} as const
}

export function TranslationsGrid() {
  const {project, can, canTranslate} = useCurrentProject()
  const {search, visibleLanguages} = useTranslationsSearch()
  const parentRef = useRef<HTMLDivElement>(null)
  const [scrollState, onScrollStateChange] = useHistoryScrollState<KeyStart>('translations')

  const languageIdsKey = visibleLanguages.map(language => language.id).join(',')
  const listContextParams = useMemo(
    () => ({
      projectId: project.id,
      namespace: search.ns,
      search: search.q,
      languageIds: languageIdsKey ? languageIdsKey.split(',') : [],
    }),
    [project.id, search.ns, search.q, languageIdsKey]
  )

  const virtualizer = useZeroVirtualizer({
    listContextParams,
    getScrollElement: useCallback(() => parentRef.current, []),
    estimateSize: useCallback(() => ESTIMATED_ROW_HEIGHT, []),
    overscan: OVERSCAN_ROWS,
    minPageSize: MIN_PAGE_SIZE,
    count: knownKeyCount(project.keyCount, search),
    getRowKey,
    toStartRow,
    getPageQuery: useCallback(
      ({limit, start, dir, settled}: GetPageQueryOptions<KeyStart>) => ({
        query: queries.translationKeyQueries.listKeys({...listContextParams, limit, start, dir}),
        options: getQueryOptions(settled),
      }),
      [listContextParams]
    ),
    getSingleQuery: useCallback(
      ({id, settled}: GetSingleQueryOptions) => ({
        query: queries.translationKeyQueries.getKey({id, languageIds: listContextParams.languageIds}),
        options: getQueryOptions(settled),
      }),
      [listContextParams]
    ),
    scrollState,
    onScrollStateChange,
  })
  const {items, spaceBefore, spaceAfter, rowsEmpty, complete} = virtualizer

  const {onKeyDown} = useGridKeyboardNavigation({
    rowKeys: items.map(item => item.key),
    columnCount: visibleLanguages.length + 1,
    scrollToItem: virtualizer.scrollToItem,
    containerRef: parentRef,
  })

  /** The edit-key hotkey works from any cell of the row, but not while typing in a cell's editor. */
  function editKeyOfFocusedRow(event: KeyboardEvent<HTMLElement>) {
    const cell = event.target as HTMLElement
    if (!can('maintainer') || !cell.matches('[data-grid-cell]')) return
    if (!matchesKeyboardEvent(event.nativeEvent, translationHotkeys.editKey)) return

    const translationKey = items.find(item => String(item.key) === cell.dataset.rowKey)?.row
    if (!translationKey) return
    event.preventDefault()
    void keyDialog.open(`edit-key-${translationKey.id}`, {translationKey})
  }

  function onGridKeyDown(event: KeyboardEvent<HTMLElement>) {
    onKeyDown(event)
    editKeyOfFocusedRow(event)
  }

  const gridStyle: CSSProperties = {
    gridTemplateColumns: `minmax(220px, 280px) repeat(${visibleLanguages.length}, minmax(220px, 1fr))`,
  }

  return (
    <div
      ref={parentRef}
      role="grid"
      aria-rowcount={-1}
      onKeyDown={onGridKeyDown}
      className="min-h-0 flex-1 overflow-auto scroll-pt-9 text-sm"
    >
      <div role="row" className="bg-background sticky top-0 z-20 grid border-b" style={gridStyle}>
        <div
          role="columnheader"
          className={`${HEADER_CELL_BACKGROUND} text-muted-foreground sticky left-0 z-10 flex items-center px-3 py-2 text-xs font-medium shadow-[1px_0_0_var(--color-border)]`}
        >
          Key
        </div>
        {visibleLanguages.map(language => (
          <LanguageColumnHeader key={language.id} language={language} />
        ))}
      </div>

      <div style={{height: spaceBefore}} />
      {rowsEmpty && complete ? (
        <EmptyState
          icon={Search01Icon}
          title="No keys found"
          description="Try another search, namespace or language filter."
        />
      ) : (
        items.map(({index, key, row}) => (
          <div
            key={key}
            {...rowAttributes(index, key)}
            role="row"
            className="hover:bg-muted/30 grid border-b transition-colors duration-100 hover:duration-0"
            style={{...gridStyle, minHeight: ESTIMATED_ROW_HEIGHT}}
          >
            {row ? (
              <>
                <KeyCell translationKey={row} rowKey={key} />
                {visibleLanguages.map((language, languageIndex) => (
                  <TranslationCell
                    key={language.id}
                    translationKey={row}
                    language={language}
                    readOnly={!canTranslate(language.id)}
                    canVerify={can('translator')}
                    rowKey={key}
                    column={languageIndex + 1}
                  />
                ))}
              </>
            ) : (
              <div className="col-span-full flex items-center gap-3 px-3 py-2.5" aria-label="Loading">
                <Skeleton className="h-3.5 w-48" />
                <Skeleton className="h-3.5 w-72" />
              </div>
            )}
          </div>
        ))
      )}
      <div style={{height: spaceAfter}} />
    </div>
  )
}

function LanguageColumnHeader({language}: {language: Language}) {
  return (
    <div
      role="columnheader"
      className={`${HEADER_CELL_BACKGROUND} flex min-w-0 items-center gap-2 border-l px-3 py-2 text-xs`}
    >
      <LanguageFlag code={language.code} />
      <span className="truncate font-medium">{language.name}</span>
      <span className="text-muted-foreground font-mono">{language.code}</span>
      {language.isBase && (
        <Badge variant="outline" className="ml-auto h-4 px-1.5 text-[10px] font-medium">
          Base
        </Badge>
      )}
    </div>
  )
}
