import {Download04Icon, Folder01Icon, Upload02Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useRef, type ChangeEvent} from 'react'

import {ResultStat} from '#/components/blocks/result-stat'
import {SettingsCard} from '#/components/layout/settings-card'
import {Button} from '#/components/ui/button'
import {useImportTranslations} from '#/lib/api/projects'

import {useCurrentProject} from '../current-project'

/** Same-origin API route: the browser sends the session cookie and saves the zip it returns. */
const EXAMPLE_ARCHIVE_URL = '/api/projects/translations/import/example.zip'

export function ImportSettings() {
  const {project} = useCurrentProject()
  const {importFiles, isPending, data: result, error} = useImportTranslations(project.id)
  const filesInputRef = useRef<HTMLInputElement>(null)
  const folderInputRef = useRef<HTMLInputElement>(null)

  function handleFilesChange(event: ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])]
    // Reset so picking the same files again still triggers a change.
    event.target.value = ''
    if (files.length > 0) importFiles(files)
  }

  return (
    <SettingsCard
      title="Import translations"
      description="Upload JSON files, a folder or a zip archive. Missing languages, namespaces and keys are created, and imported values replace existing translations."
      footer={
        <>
          <Button variant="outline" isDisabled={isPending} onPress={() => folderInputRef.current?.click()}>
            <HugeiconsIcon icon={Folder01Icon} strokeWidth={2} />
            Choose folder
          </Button>
          <Button isPending={isPending} onPress={() => filesInputRef.current?.click()}>
            <HugeiconsIcon icon={Upload02Icon} strokeWidth={2} />
            Choose files
          </Button>
        </>
      }
    >
      <input
        ref={filesInputRef}
        type="file"
        accept=".json,.zip"
        multiple
        className="hidden"
        onChange={handleFilesChange}
      />
      {/* `webkitdirectory` isn't in React's input types; it makes the picker select a whole folder. */}
      <input
        ref={input => {
          folderInputRef.current = input
          input?.setAttribute('webkitdirectory', '')
        }}
        type="file"
        className="hidden"
        onChange={handleFilesChange}
      />

      <div className="space-y-3 text-sm">
        <ExampleArchiveLink />

        {isPending && <p className="text-muted-foreground">Importing translations, this may take a moment&hellip;</p>}

        {error && (
          <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border p-3">
            {error.message}
          </div>
        )}

        {result && !isPending && <ImportResult result={result} />}
      </div>
    </SettingsCard>
  )
}

function ExampleArchiveLink() {
  return (
    <a
      href={EXAMPLE_ARCHIVE_URL}
      download
      className="text-foreground inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline"
    >
      <HugeiconsIcon icon={Download04Icon} strokeWidth={2} className="size-3.5" />
      Download sample
    </a>
  )
}

type ImportTranslationsResult = NonNullable<ReturnType<typeof useImportTranslations>['data']>

function ImportResult({result}: {result: ImportTranslationsResult}) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-6">
        <ResultStat label="Languages created" value={result.languagesCreated} />
        <ResultStat label="Namespaces created" value={result.namespacesCreated} />
        <ResultStat label="Keys created" value={result.keysCreated} />
        <ResultStat label="Translations added" value={result.translationsCreated} />
        <ResultStat label="Translations updated" value={result.translationsUpdated} />
      </div>

      {result.errors.length > 0 && (
        <div className="max-h-40 overflow-auto rounded-md border p-3">
          <p className="mb-2 font-medium">Skipped</p>
          <ul className="text-muted-foreground space-y-1">
            {result.errors.map(({file, key, reason}) => (
              <li key={`${file}-${key}-${reason}`}>
                <code>{file}</code>
                {key && (
                  <>
                    {' '}
                    → <code>{key}</code>
                  </>
                )}
                : {reason}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
