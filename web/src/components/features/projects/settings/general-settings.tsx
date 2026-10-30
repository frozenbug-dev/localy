import {useNavigate, useParams} from '@tanstack/react-router'
import {toast} from 'sonner'
import * as z from 'zod'

import {useAppForm} from '#/components/form'
import {SettingsCard} from '#/components/layout/settings-card'
import {useZero} from '#/lib/zero/use-zero'

import {useCurrentProject} from '../current-project'

const GeneralSettingsSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.').max(120),
  slug: z
    .string()
    .min(1, 'Slug is required.')
    .max(64)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and dashes.'),
  description: z.string().trim().max(500, 'Keep it under 500 characters.'),
})

export function GeneralSettings() {
  const {project} = useCurrentProject()
  const {workspace} = useParams({from: '/$workspace'})
  const navigate = useNavigate()
  const {mutators, attemptMutation} = useZero()

  const form = useAppForm({
    defaultValues: {name: project.name, slug: project.slug, description: project.description ?? ''},
    validators: {onSubmit: GeneralSettingsSchema},
    async onSubmit({value, formApi}) {
      const saved = await attemptMutation(
        mutators.projects.update({
          id: project.id,
          name: value.name,
          slug: value.slug,
          description: value.description || null,
        }),
        async () => true
      )
      if (!saved) return

      formApi.reset(value)
      toast.success('Project updated')
      // The slug is part of the URL, so follow it.
      if (value.slug !== project.slug) {
        await navigate({
          to: '/$workspace/projects/$project/settings',
          params: {workspace, project: value.slug},
          replace: true,
        })
      }
    },
  })

  return (
    <form
      noValidate
      onSubmit={event => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <form.AppForm>
        <SettingsCard
          title="General"
          description="The project's name, address and what it's for."
          footer={
            <form.Subscribe selector={state => state.isDirty}>
              {isDirty => <form.SubmitButton disabled={!isDirty}>Save changes</form.SubmitButton>}
            </form.Subscribe>
          }
        >
          <div className="flex flex-col gap-4">
            <form.AppField name="name">
              {field => <field.TextField label="Name" placeholder="Mobile app" />}
            </form.AppField>
            <form.AppField name="slug">
              {field => (
                <field.SlugField
                  label="Slug"
                  prefix={`/${workspace}/projects/`}
                  helpText="Changing it changes the project's URLs; old links stop working."
                />
              )}
            </form.AppField>
            <form.AppField name="description">
              {field => (
                <field.TextareaField
                  label="Description"
                  placeholder="What is this project for? Helps translators with context."
                  rows={3}
                  maxLength={500}
                />
              )}
            </form.AppField>
            <form.FormError />
          </div>
        </SettingsCard>
      </form.AppForm>
    </form>
  )
}
