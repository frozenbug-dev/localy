import type {ProjectMember} from 'server/zero/schema'
import * as z from 'zod'

import {useAppForm} from '#/components/form'
import {Dialog, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from '#/components/ui/dialog'
import {createOverlay, type CreateOverlayProps} from '#/hooks/use-overlay.tsx'
import {useZero} from '#/lib/zero/use-zero'

import {LanguagesField, toLanguageAssignments} from './languages-field'

const AssignLanguagesSchema = z.object({languageIds: z.array(z.string())})

function AssignLanguagesDialog({
  member,
  open,
  onOpenChange,
  onExitComplete,
}: CreateOverlayProps & {member: ProjectMember}) {
  const {mutators, attemptMutation} = useZero()

  const form = useAppForm({
    // The base language is not assignable; an older assignment of it is dropped on save.
    defaultValues: {
      languageIds: member.assignedLanguages?.filter(language => !language.isBase).map(language => language.id) ?? [],
    },
    validators: {onSubmit: AssignLanguagesSchema},
    async onSubmit({value}) {
      const saved = await attemptMutation(
        mutators.projectMembers.setLanguages({
          id: member.id,
          languageAssignments: toLanguageAssignments(value.languageIds),
        }),
        async () => true
      )
      if (saved) onOpenChange?.({open: false})
    },
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange} onExitComplete={onExitComplete} className="max-w-md">
      <DialogHeader>
        <DialogTitle>Assign languages</DialogTitle>
        <DialogDescription>
          {member.user?.name ?? 'This translator'} can edit only these languages. Without any, they can only read.
        </DialogDescription>
      </DialogHeader>

      <form
        className="grid gap-3"
        onSubmit={event => {
          event.preventDefault()
          void form.handleSubmit()
        }}
      >
        <form.AppForm>
          <form.AppField name="languageIds">{() => <LanguagesField label="Languages" />}</form.AppField>
          <form.FormError />
          <DialogFooter>
            <form.SubmitButton>Save languages</form.SubmitButton>
          </DialogFooter>
        </form.AppForm>
      </form>
    </Dialog>
  )
}

export const assignLanguagesDialog = createOverlay(AssignLanguagesDialog)
