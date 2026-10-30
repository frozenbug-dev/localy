import {Delete02Icon, Upload02Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useRef, type ChangeEvent} from 'react'
import {projectColors, type ProjectColor} from 'server/zero/schema'
import {toast} from 'sonner'
import * as z from 'zod'

import {useAppForm, type SwatchOption} from '#/components/form'
import {SettingsCard} from '#/components/layout/settings-card'
import {Button} from '#/components/ui/button'
import {useUploadProjectLogo} from '#/lib/api/projects'
import {useZero} from '#/lib/zero/use-zero'

import {useCurrentProject} from '../current-project'
import {ProjectAvatar} from '../project-avatar'
import {projectColorStyles} from '../project-colors'

const colorOptions: SwatchOption[] = projectColors.map(color => ({
  value: color,
  label: projectColorStyles[color].label,
  swatchClassName: projectColorStyles[color].swatch,
}))

export function AppearanceSettings() {
  const {project} = useCurrentProject()
  const {mutators, attemptMutation} = useZero()

  const form = useAppForm({
    defaultValues: {color: project.color as string},
    validators: {onSubmit: z.object({color: z.enum(projectColors)})},
    async onSubmit({value, formApi}) {
      const saved = await attemptMutation(
        mutators.projects.update({id: project.id, color: value.color as ProjectColor}),
        async () => true
      )
      if (!saved) return
      formApi.reset(value)
      toast.success('Appearance updated')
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
          title="Appearance"
          description="How the project shows up in the sidebar and project list."
          footer={
            <form.Subscribe selector={state => state.isDirty}>
              {isDirty => <form.SubmitButton disabled={!isDirty}>Save changes</form.SubmitButton>}
            </form.Subscribe>
          }
        >
          <div className="flex flex-col gap-6">
            <form.Subscribe selector={state => state.values.color}>
              {color => <LogoPicker previewColor={color as ProjectColor} />}
            </form.Subscribe>
            <form.AppField name="color">
              {field => (
                <field.SwatchField
                  label="Color"
                  options={colorOptions}
                  helpText="Used behind the initials when there's no logo."
                />
              )}
            </form.AppField>
          </div>
        </SettingsCard>
      </form.AppForm>
    </form>
  )
}

/** Logo changes apply immediately (like a profile picture), unlike the color, which is saved with the form. */
function LogoPicker({previewColor}: {previewColor: ProjectColor}) {
  const {project} = useCurrentProject()
  const {mutators, attemptMutation} = useZero()
  const {upload, isPending} = useUploadProjectLogo(project.id)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    upload(file, {
      onSuccess: () => toast.success('Logo updated'),
      onError: error => toast.error(error.message ?? 'Failed to upload the logo'),
    })
  }

  function removeLogo() {
    void attemptMutation(mutators.projects.update({id: project.id, logo: null}), async () => undefined)
  }

  return (
    <div className="flex items-center gap-4">
      <ProjectAvatar project={{...project, color: previewColor}} size="lg" />
      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
          <Button
            type="button"
            variant="outline"
            size="sm"
            isPending={isPending}
            onPress={() => fileInputRef.current?.click()}
          >
            <HugeiconsIcon icon={Upload02Icon} strokeWidth={2} />
            {project.logo ? 'Replace logo' : 'Upload logo'}
          </Button>
          {project.logo && (
            <Button type="button" variant="ghost" size="sm" onPress={removeLogo}>
              <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
              Remove
            </Button>
          )}
        </div>
        <p className="text-muted-foreground text-xs">Square image, PNG or JPG, up to 5 MB.</p>
      </div>
    </div>
  )
}
