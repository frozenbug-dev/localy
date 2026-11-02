import {FolderLibraryIcon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {ChevronRightIcon} from 'lucide-react'
import {useRef, useState, type KeyboardEvent} from 'react'
import {KeyName} from 'server/zero/mutators'
import type {TranslationKey} from 'server/zero/schema'
import {cn} from 'tailwind-variants'
import {uuidv7} from 'uuidv7'
import * as z from 'zod'

import {IcuEditor} from '#/components/blocks/icu-editor'
import {useAppForm} from '#/components/form'
import {Dialog, DialogTitle} from '#/components/ui/dialog'
import {FieldError} from '#/components/ui/field'
import {Input} from '#/components/ui/input'
import {Kbd} from '#/components/ui/kbd'
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '#/components/ui/select'
import {Switch} from '#/components/ui/switch'
import {Textarea} from '#/components/ui/textarea'
import {createOverlay, type CreateOverlayProps} from '#/hooks/use-overlay.tsx'
import {useZero} from '#/lib/zero/use-zero'

import {useCurrentProject} from '../projects/current-project'
import {ProjectAvatar} from '../projects/project-avatar'

const DEFAULT_NAMESPACE = 'default'
const SUBMIT_HOTKEY = 'Mod+Enter'

/** Composer-style fields: no chrome, the dialog itself is the frame. */
const borderlessFieldClassName =
  'h-auto min-h-0 rounded-none border-0 bg-transparent px-0 py-0 shadow-none hover:border-0 focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent'

/** Pills in the dialog's breadcrumb (project › namespace). */
const pillClassName = 'flex h-7 w-auto items-center gap-1.5 rounded-md border px-2 text-xs font-medium'

const KeyFormSchema = z.object({
  name: KeyName,
  namespace: z.string(),
  description: z.string(),
  baseValue: z.string(),
})

type KeyFormValues = z.infer<typeof KeyFormSchema>

interface KeyDialogProps {
  /** Edits this key when given, creates a new one otherwise. */
  translationKey?: TranslationKey
  defaultNamespace?: string
}

function KeyDialog({
  open,
  onOpenChange,
  onExitComplete,
  translationKey,
  defaultNamespace,
}: CreateOverlayProps & KeyDialogProps) {
  const {project} = useCurrentProject()
  const {mutators, attemptMutation} = useZero()
  const baseLanguage = project.languages.find(language => language.isBase)
  const isEditing = Boolean(translationKey)
  const keyNameRef = useRef<HTMLInputElement>(null)
  const [shouldCreateMore, setShouldCreateMore] = useState(false)
  // Bumped after each "create more" so the uncontrolled translation editor remounts empty.
  const [formGeneration, setFormGeneration] = useState(0)

  const namespaceOptions = [
    {id: DEFAULT_NAMESPACE, label: 'Default'},
    ...project.namespaces.map(namespace => ({id: namespace.id, label: namespace.name})),
  ]

  function close() {
    onOpenChange?.({open: false})
  }

  function startNextKey(namespace: string) {
    form.reset(initialValues(undefined, namespace))
    setFormGeneration(generation => generation + 1)
    keyNameRef.current?.focus()
  }

  const form = useAppForm({
    defaultValues: initialValues(translationKey, defaultNamespace),
    validators: {onSubmit: KeyFormSchema},
    async onSubmit({value}) {
      const namespaceId = value.namespace === DEFAULT_NAMESPACE ? null : value.namespace
      const description = value.description.trim() || null

      const mutation = translationKey
        ? mutators.translationKeys.update({id: translationKey.id, name: value.name, namespaceId, description})
        : mutators.translationKeys.create({
            id: uuidv7(),
            projectId: project.id,
            name: value.name,
            namespaceId,
            description,
            translations:
              baseLanguage && value.baseValue
                ? [{id: uuidv7(), languageId: baseLanguage.id, value: value.baseValue}]
                : [],
          })

      const saved = await attemptMutation(mutation, async () => true)
      if (!saved) return
      if (!isEditing && shouldCreateMore) startNextKey(value.namespace)
      else close()
    },
  })

  function submit() {
    void form.handleSubmit()
  }

  function submitOnModEnter(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) return
    event.preventDefault()
    submit()
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      onExitComplete={onExitComplete}
      className="top-[15vh] max-w-2xl translate-y-0 gap-0 p-0"
    >
      <DialogTitle className="sr-only">{isEditing ? 'Edit key' : 'New key'}</DialogTitle>

      <form
        className="flex flex-col"
        onKeyDown={submitOnModEnter}
        onSubmit={event => {
          event.preventDefault()
          submit()
        }}
      >
        <form.AppForm>
          <div className="flex items-center gap-1.5 py-2.5 pr-12 pl-4">
            <span className={cn(pillClassName, 'text-foreground')}>
              <ProjectAvatar project={project} className="size-4 text-[8px]" />
              {project.name}
            </span>
            <ChevronRightIcon aria-hidden className="text-muted-foreground size-3.5" />
            <form.AppField name="namespace">
              {field => (
                <Select
                  aria-label="Namespace"
                  value={field.state.value}
                  onChange={value => field.handleChange(String(value))}
                >
                  <SelectTrigger size="sm" className={cn(pillClassName, 'shadow-none')}>
                    <HugeiconsIcon
                      icon={FolderLibraryIcon}
                      strokeWidth={2}
                      className="text-muted-foreground size-3.5"
                    />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {namespaceOptions.map(option => (
                      <SelectItem key={option.id} id={option.id}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </form.AppField>
          </div>

          <div className="flex flex-col gap-3 px-4 pt-2 pb-6">
            <form.AppField name="name">
              {field => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <div className="flex flex-col gap-1">
                    <Input
                      ref={keyNameRef}
                      autoFocus
                      aria-label="Key name"
                      aria-invalid={isInvalid}
                      placeholder="checkout.button.pay"
                      value={field.state.value}
                      onChange={event => field.handleChange(event.target.value)}
                      onBlur={field.handleBlur}
                      className={cn(borderlessFieldClassName, 'font-mono text-base font-medium md:text-base')}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors.slice(0, 1)} className="text-xs" />}
                  </div>
                )
              }}
            </form.AppField>

            {!isEditing && baseLanguage && (
              <form.AppField name="baseValue">
                {field => (
                  <IcuEditor
                    key={formGeneration}
                    aria-label={`${baseLanguage.name} translation`}
                    placeholder={`${baseLanguage.name} translation…`}
                    defaultValue={field.state.value}
                    onChange={field.handleChange}
                    onSubmit={submit}
                    onCancel={close}
                    className="text-sm/6"
                  />
                )}
              </form.AppField>
            )}

            <form.AppField name="description">
              {field => (
                <Textarea
                  aria-label="Description"
                  placeholder="Add description…"
                  rows={1}
                  value={field.state.value}
                  onChange={event => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                  className={cn(borderlessFieldClassName, 'text-muted-foreground resize-none text-xs md:text-xs/5')}
                />
              )}
            </form.AppField>

            <form.FormError />
          </div>

          <div className="flex items-center justify-end gap-4 px-4 pt-1 pb-4">
            {!isEditing && (
              <Switch
                size="sm"
                isSelected={shouldCreateMore}
                onChange={setShouldCreateMore}
                className="text-muted-foreground text-xs"
              >
                Create more
              </Switch>
            )}
            <form.SubmitButton size="sm">
              {isEditing ? 'Save' : 'Create key'}
              <Kbd hotkey={SUBMIT_HOTKEY} />
            </form.SubmitButton>
          </div>
        </form.AppForm>
      </form>
    </Dialog>
  )
}

export const keyDialog = createOverlay(KeyDialog)

function initialValues(translationKey: TranslationKey | undefined, namespace: string | undefined): KeyFormValues {
  return {
    name: translationKey?.name ?? '',
    namespace: translationKey?.namespaceId ?? namespace ?? DEFAULT_NAMESPACE,
    description: translationKey?.description ?? '',
    baseValue: '',
  }
}
