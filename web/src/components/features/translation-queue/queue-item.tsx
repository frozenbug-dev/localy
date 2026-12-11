import {Comment01Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useState, type ReactNode} from 'react'
import type {Language, TranslationKey} from 'server/zero/schema'
import {tv} from 'tailwind-variants'

import {IcuEditor} from '#/components/blocks/icu-editor'
import {IcuMessage} from '#/components/blocks/icu-message'
import {LanguageFlag} from '#/components/blocks/language-flag'
import {Badge} from '#/components/ui/badge'
import {Button} from '#/components/ui/button'
import {Kbd} from '#/components/ui/kbd'
import {useZero} from '#/lib/zero/use-zero'

import {commentsButtonLabel, CommentsPopover, hasOpenThreadIn, OpenThreadDot} from '../comments/comments-popover'
import {NamespaceLabel} from '../namespaces/namespace-icon'
import {useCurrentProject} from '../projects/current-project'
import type {QueueItem as QueueItemData} from './use-translation-queue'

const APPLY_HOTKEY = 'Mod+Enter'

/** The source text and the translation editor share one input look, so the two sides read as a pair. */
const translationField = tv({
  base: [
    'min-h-16 flex-1 rounded-lg border border-input px-3 py-2 text-sm',
    'break-words whitespace-pre-wrap shadow-xs shadow-black/3',
  ],
  variants: {
    editable: {
      true: [
        'max-h-60 overflow-y-auto bg-background dark:bg-input/30',
        // The editor fills the whole box (stretched to the source text's height), so clicking anywhere in it focuses.
        'flex flex-col *:flex-1 [&_.cm-scroller]:flex-1',
        'transition-colors hover:border-input-hover',
        'focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30',
      ],
      false: 'bg-muted/50 dark:bg-input/10',
    },
  },
})

interface QueueItemProps {
  item: QueueItemData
  /** Called right after the translation is saved and verified (optimistically), before the item leaves the queue. */
  onApplied: () => void
}

/**
 * One unverified translation: the key, then its base-language text next to the target language's editor, filled with
 * the current text. Applying saves and verifies it, so applying unchanged text is how a translation gets reviewed.
 */
export function QueueItem({item, onApplied}: QueueItemProps) {
  const {project, canTranslate} = useCurrentProject()
  const {mutators, attemptMutation} = useZero()
  const {translationId, value, translationKey, language, sourceText} = item
  const [draft, setDraft] = useState(value ?? '')
  const baseLanguage = project.languages.find(projectLanguage => projectLanguage.isBase)
  const isEditable = canTranslate(language.id)
  const canApply = draft.trim() !== ''

  function apply() {
    if (!canApply) return
    void attemptMutation(
      mutators.translations.set({
        id: translationId,
        keyId: translationKey.id,
        languageId: language.id,
        value: draft,
        source: 'queue',
      }),
      async () => undefined
    )
    onApplied()
  }

  return (
    <article data-queue-item={translationId} className="bg-card space-y-3 rounded-lg border p-3">
      <header className="flex items-start gap-2">
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex items-center gap-1.5">
            <h2 className="truncate font-mono text-xs font-medium">{translationKey.name}</h2>
            {translationKey.namespace && (
              <Badge variant="outline">
                <NamespaceLabel namespace={translationKey.namespace} className="gap-1" />
              </Badge>
            )}
          </div>
          {translationKey.description && <p className="text-muted-foreground text-xs">{translationKey.description}</p>}
        </div>
        <QueueItemComments translationKey={translationKey} language={language} />
        {isEditable && (
          <Button variant="ghost" size="xs" onPress={apply} isDisabled={!canApply}>
            {draft === value ? 'Verify' : 'Apply'}
            <Kbd hotkey={APPLY_HOTKEY} />
          </Button>
        )}
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        {baseLanguage && (
          <LanguageColumn language={baseLanguage}>
            {sourceText ? (
              <IcuMessage value={sourceText} className={translationField({editable: false})} />
            ) : (
              <p className={translationField({editable: false, className: 'text-muted-foreground'})}>No source text</p>
            )}
          </LanguageColumn>
        )}

        <LanguageColumn language={language}>
          {isEditable ? (
            <IcuEditor
              aria-label={`${translationKey.name} in ${language.name}`}
              placeholder={`Translate to ${language.name}…`}
              defaultValue={value ?? ''}
              onChange={setDraft}
              onSubmit={apply}
              className={translationField({editable: true})}
            />
          ) : (
            <TranslationPreview value={value} />
          )}
        </LanguageColumn>
      </div>
    </article>
  )
}

function QueueItemComments({translationKey, language}: {translationKey: TranslationKey; language: Language}) {
  const hasOpenThread = hasOpenThreadIn(translationKey, language.id)
  const label = `${translationKey.name} in ${language.name}`

  return (
    <CommentsPopover keyId={translationKey.id} languageId={language.id} label={label}>
      <Button
        variant="ghost"
        size="xs"
        aria-label={commentsButtonLabel(label, hasOpenThread)}
        className="group/comments"
      >
        <span className="relative">
          <HugeiconsIcon icon={Comment01Icon} className="size-3.5" />
          {hasOpenThread && <OpenThreadDot className="ring-card absolute -top-0.5 -right-0.5 size-1.5 ring-1" />}
        </span>
        {hasOpenThread ? 'Comments' : 'Comment'}
      </Button>
    </CommentsPopover>
  )
}

/** The current text, read-only, for languages the user may not translate. */
function TranslationPreview({value}: {value: string | null}) {
  if (!value) {
    return <p className={translationField({editable: false, className: 'text-muted-foreground'})}>Missing</p>
  }

  return <IcuMessage value={value} className={translationField({editable: false})} />
}

function LanguageColumn({language, children}: {language: Language; children: ReactNode}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
        <LanguageFlag code={language.code} />
        {language.name}
      </span>
      {children}
    </div>
  )
}
