import {KeyName} from 'server/zero/mutators'
import type {TranslationKey} from 'server/zero/schema'
import {uuidv7} from 'uuidv7'
import * as z from 'zod'

import {useAppForm, type SelectFieldOption} from '#/components/form'
import {Dialog, DialogFooter, DialogHeader, DialogTitle} from '#/components/ui/dialog'
import {createOverlay, type CreateOverlayProps} from '#/hooks/use-overlay.tsx'
import {useZero} from '#/lib/zero/use-zero'

import {useCurrentProject} from '../projects/current-project'

const DEFAULT_NAMESPACE = 'default'

const KeyFormSchema = z.object({
  name: KeyName,
  namespace: z.string(),
  description: z.string(),
  baseValue: z.string(),
})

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

  const namespaceOptions: SelectFieldOption[] = [
    {id: DEFAULT_NAMESPACE, label: 'Default'},
    ...project.namespaces.map(namespace => ({id: namespace.id, label: namespace.name})),
  ]

  const form = useAppForm({
    defaultValues: {
      name: translationKey?.name ?? '',
      namespace: translationKey?.namespaceId ?? defaultNamespace ?? DEFAULT_NAMESPACE,
      description: translationKey?.description ?? '',
      baseValue: '',
    },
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
      if (saved) onOpenChange?.({open: false})
    },
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange} onExitComplete={onExitComplete} className="max-w-md">
      <DialogHeader>
        <DialogTitle>{isEditing ? 'Edit key' : 'New key'}</DialogTitle>
      </DialogHeader>

      <form
        className="grid gap-3"
        onSubmit={event => {
          event.preventDefault()
          void form.handleSubmit()
        }}
      >
        <form.AppForm>
          <form.AppField name="name">
            {field => <field.TextField label="Key" placeholder="checkout.button.pay" autoFocus />}
          </form.AppField>
          <form.AppField name="namespace">
            {field => <field.SelectField label="Namespace" options={namespaceOptions} />}
          </form.AppField>
          <form.AppField name="description">
            {field => <field.TextareaField label="Description" placeholder="Context for translators" rows={2} />}
          </form.AppField>
          {!isEditing && baseLanguage && (
            <form.AppField name="baseValue">
              {field => <field.TextareaField label={`${baseLanguage.name} (base)`} rows={2} />}
            </form.AppField>
          )}

          <form.FormError />
          <DialogFooter>
            <form.SubmitButton>{isEditing ? 'Save' : 'Create key'}</form.SubmitButton>
          </DialogFooter>
        </form.AppForm>
      </form>
    </Dialog>
  )
}

export const keyDialog = createOverlay(KeyDialog)
