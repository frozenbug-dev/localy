import {useQuery} from '@rocicorp/zero/react'
import {queries} from 'server/zero/queries'
import {projectRoles, type ProjectRole} from 'server/zero/schema'
import {uuidv7} from 'uuidv7'
import * as z from 'zod'

import {useAppForm} from '#/components/form'
import {Dialog, DialogFooter, DialogHeader, DialogTitle} from '#/components/ui/dialog'
import {createOverlay, type CreateOverlayProps} from '#/hooks/use-overlay.tsx'
import {useZero} from '#/lib/zero/use-zero'

import {useCurrentProject} from '../projects/current-project'
import {LanguagesField, toLanguageAssignments} from './languages-field'
import {projectRoleOptions} from './project-role-options'

const AddMemberSchema = z.object({
  userId: z.string().min(1, 'Pick a workspace member.'),
  role: z.enum(projectRoles),
  languageIds: z.array(z.string()),
})

interface AddProjectMemberDialogProps {
  existingUserIds: string[]
}

function AddProjectMemberDialog({
  open,
  onOpenChange,
  onExitComplete,
  existingUserIds,
}: CreateOverlayProps & AddProjectMemberDialogProps) {
  const {project} = useCurrentProject()
  const {mutators, attemptMutation} = useZero()
  const [workspaceMembers] = useQuery(queries.projectMemberQueries.listWorkspaceMembers())

  const candidateOptions = workspaceMembers
    .filter(member => !existingUserIds.includes(member.userId))
    .map(member => ({
      id: member.userId,
      label: member.user ? `${member.user.name} (${member.user.email})` : member.userId,
    }))

  const form = useAppForm({
    defaultValues: {userId: '', role: 'translator' as ProjectRole, languageIds: [] as string[]},
    validators: {onSubmit: AddMemberSchema},
    async onSubmit({value}) {
      const added = await attemptMutation(
        mutators.projectMembers.add({
          id: uuidv7(),
          projectId: project.id,
          userId: value.userId,
          role: value.role,
          // Only translators are limited to languages, so other roles don't keep a stale selection.
          languageAssignments: value.role === 'translator' ? toLanguageAssignments(value.languageIds) : [],
        }),
        async () => true
      )
      if (added) onOpenChange?.({open: false})
    },
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange} onExitComplete={onExitComplete} className="max-w-md">
      <DialogHeader>
        <DialogTitle>Add member</DialogTitle>
      </DialogHeader>

      <form
        className="grid gap-3"
        onSubmit={event => {
          event.preventDefault()
          void form.handleSubmit()
        }}
      >
        <form.AppForm>
          <form.AppField name="userId">
            {field => (
              <field.SelectField
                label="Workspace member"
                placeholder={candidateOptions.length ? 'Select a member' : 'Everyone is already a member'}
                options={candidateOptions}
              />
            )}
          </form.AppField>
          <form.AppField name="role">
            {field => <field.SelectField label="Role" options={projectRoleOptions} />}
          </form.AppField>
          <form.Subscribe selector={state => state.values.role}>
            {role =>
              role === 'translator' && (
                <form.AppField name="languageIds">
                  {() => <LanguagesField label="Languages" helpText="The languages this translator can edit." />}
                </form.AppField>
              )
            }
          </form.Subscribe>
          <form.FormError />
          <DialogFooter>
            <form.SubmitButton>Add member</form.SubmitButton>
          </DialogFooter>
        </form.AppForm>
      </form>
    </Dialog>
  )
}

export const addProjectMemberDialog = createOverlay(AddProjectMemberDialog)
