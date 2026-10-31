import {useNavigate, useRouteContext} from '@tanstack/react-router'
import {useMemo} from 'react'
import slugify from 'slugify'
import {uuidv7} from 'uuidv7'
import * as z from 'zod'

import {useAppForm} from '#/components/form'
import {Dialog, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from '#/components/ui/dialog'
import {createOverlay, type CreateOverlayProps} from '#/hooks/use-overlay.tsx'
import {isLanguageCode, languageFieldsFor} from '#/lib/locales'
import {useZero} from '#/lib/zero/use-zero'

const CreateProjectSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.'),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and dashes.'),
  baseLanguage: z.string().refine(isLanguageCode, 'Pick the base language.'),
})

function CreateProjectDialog({open, onOpenChange, onExitComplete}: CreateOverlayProps) {
  const {session} = useRouteContext({from: '/$workspace'})
  const navigate = useNavigate()
  const {mutators, attemptMutation} = useZero()

  const defaultValues = useMemo(() => ({name: '', slug: '', baseLanguage: 'en'}), [])

  const form = useAppForm({
    defaultValues,
    validators: {onSubmit: CreateProjectSchema},
    async onSubmit({value}) {
      const created = await attemptMutation(
        mutators.projects.create({
          id: uuidv7(),
          name: value.name,
          slug: value.slug,
          creatorProjectMemberId: uuidv7(),
          baseLanguage: {id: uuidv7(), ...languageFieldsFor(value.baseLanguage)},
        }),
        async () => true
      )
      if (!created) return

      onOpenChange?.({open: false})
      await navigate({
        to: '/$workspace/projects/$project/translations',
        params: {workspace: session.organization.slug, project: value.slug},
      })
    },
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange} onExitComplete={onExitComplete} className="max-w-md">
      <DialogHeader>
        <DialogTitle>New project</DialogTitle>
        <DialogDescription>A project holds the languages, namespaces and keys of one app.</DialogDescription>
      </DialogHeader>

      <form
        className="grid gap-3"
        onSubmit={event => {
          event.preventDefault()
          void form.handleSubmit()
        }}
      >
        <form.AppForm>
          <form.AppField
            name="name"
            listeners={{
              onChange: ({value}) => form.setFieldValue('slug', slugify(value, {lower: true, strict: true})),
            }}
          >
            {field => <field.TextField label="Name" placeholder="Mobile app" autoFocus />}
          </form.AppField>
          <form.AppField name="slug">
            {field => <field.TextField label="Slug" placeholder="mobile-app" />}
          </form.AppField>

          <form.AppField name="baseLanguage">
            {field => (
              <field.LocaleField label="Base language" helpText="Other languages are translated from this one." />
            )}
          </form.AppField>

          <form.FormError />
          <DialogFooter>
            <form.SubmitButton>Create project</form.SubmitButton>
          </DialogFooter>
        </form.AppForm>
      </form>
    </Dialog>
  )
}

export const createProjectDialog = createOverlay(CreateProjectDialog)
