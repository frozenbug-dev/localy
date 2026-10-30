import {useNavigate, useRouteContext} from '@tanstack/react-router'
import {useMemo} from 'react'
import slugify from 'slugify'
import {uuidv7} from 'uuidv7'
import * as z from 'zod'

import {useAppForm} from '#/components/form'
import {Dialog, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from '#/components/ui/dialog'
import {createOverlay, type CreateOverlayProps} from '#/hooks/use-overlay.tsx'
import {useZero} from '#/lib/zero/use-zero'

const CreateProjectSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.'),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and dashes.'),
  baseLanguageCode: z.string().trim().min(2, 'Use a code like en or de-AT.'),
  baseLanguageName: z.string().trim().min(1, 'Language name is required.'),
})

function CreateProjectDialog({open, onOpenChange, onExitComplete}: CreateOverlayProps) {
  const {session} = useRouteContext({from: '/$workspace'})
  const navigate = useNavigate()
  const {mutators, attemptMutation} = useZero()

  const defaultValues = useMemo(() => ({name: '', slug: '', baseLanguageCode: 'en', baseLanguageName: 'English'}), [])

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
          baseLanguage: {id: uuidv7(), code: value.baseLanguageCode, name: value.baseLanguageName},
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

          <div className="grid grid-cols-[6rem_1fr] gap-3">
            <form.AppField name="baseLanguageCode">
              {field => <field.TextField label="Base language" placeholder="en" />}
            </form.AppField>
            <form.AppField name="baseLanguageName">
              {field => <field.TextField label="Language name" placeholder="English" />}
            </form.AppField>
          </div>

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
