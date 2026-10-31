import {
  rowAttributes,
  useHistoryScrollState,
  useZeroVirtualizer,
  type GetPageQueryOptions,
  type GetSingleQueryOptions,
} from '@rocicorp/zero-virtual/react'
import {useCallback, useMemo, useRef, type CSSProperties} from 'react'
import {queries, type KeyStart} from 'server/zero/queries'
import type {Language, TranslationKey} from 'server/zero/schema'

import {useCurrentProject} from '../projects/current-project'
import {KeyCell} from './key-cell'
import {NewKeyRow} from './new-key-row'
import {TranslationCell} from './translation-cell'
import {useGridKeyboardNavigation} from './use-grid-keyboard-navigation'
import {useTranslationsSearch} from './use-translations-search'

const ESTIMATED_ROW_HEIGHT = 36

function getRowKey(key: TranslationKey) {
  return key.id
}

function toStartRow(key: TranslationKey): KeyStart {
  return {id: key.id, name: key.name}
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

  const gridStyle: CSSProperties = {
    gridTemplateColumns: `minmax(220px, 280px) repeat(${visibleLanguages.length}, minmax(220px, 1fr))`,
  }

  return (
    <div
      ref={parentRef}
      role="grid"
      aria-rowcount={-1}
      onKeyDown={onKeyDown}
      className="min-h-0 flex-1 overflow-auto scroll-pt-9 text-sm"
    >
      <div role="row" className="bg-background sticky top-0 z-20 grid border-b" style={gridStyle}>
        <div role="columnheader" className="bg-background sticky left-0 z-10 px-3 py-2 text-xs font-medium">
          Key
        </div>
        {visibleLanguages.map(language => (
          <LanguageColumnHeader key={language.id} language={language} />
        ))}
      </div>

      <div style={{height: spaceBefore}} />
      {rowsEmpty && complete ? (
        <div className="text-muted-foreground flex h-32 items-center justify-center">No keys found</div>
      ) : (
        items.map(({index, key, row}) => (
          <div
            key={key}
            {...rowAttributes(index, key)}
            role="row"
            className="hover:bg-muted/40 grid border-b transition-colors duration-100 hover:duration-0"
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
                    rowKey={key}
                    column={languageIndex + 1}
                  />
                ))}
              </>
            ) : (
              <div className="text-muted-foreground col-span-full px-3 py-2">Loading…</div>
            )}
          </div>
        ))
      )}
      <div style={{height: spaceAfter}} />
      {can('maintainer') && <NewKeyRow languages={visibleLanguages} gridStyle={gridStyle} />}
    </div>
  )
}

function LanguageColumnHeader({language}: {language: Language}) {
  return (
    <div role="columnheader" className="flex items-center gap-1.5 border-l px-3 py-2 text-xs font-medium">
      <span>{language.name}</span>
      <span className="text-muted-foreground font-mono">{language.code}</span>
      {language.isBase && <span className="text-muted-foreground">· base</span>}
    </div>
  )
}
