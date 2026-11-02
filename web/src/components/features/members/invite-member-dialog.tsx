import {useRouteContext} from '@tanstack/react-router'
import {workspaceRoles, type WorkspaceRole} from 'server/zero/schema'
import * as z from 'zod'

import {useAppForm, useFormErrors} from '#/components/form'
import {Dialog, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from '#/components/ui/dialog'
import {createOverlay, type CreateOverlayProps} from '#/hooks/use-overlay.tsx'
import {useInviteMember} from '#/lib/api/members'

import {getAssignableWorkspaceRoles, toWorkspaceRoleOptions} from './workspace-role-options'

const InviteMemberSchema = z.object({
  email: z.email('Enter a valid email address.'),
  role: z.enum(workspaceRoles),
})

function InviteMemberDialog({open, onOpenChange, onExitComplete}: CreateOverlayProps) {
  const {session} = useRouteContext({from: '/$workspace'})
  const {inviteMember} = useInviteMember()
  const {formElement, forwardErrorToForm} = useFormErrors()
  const roleOptions = toWorkspaceRoleOptions(getAssignableWorkspaceRoles(session.organization.role))

  const form = useAppForm({
    defaultValues: {email: '', role: 'member' as WorkspaceRole},
    validators: {onSubmit: InviteMemberSchema},
    async onSubmit({value, formApi}) {
      try {
        await inviteMember({email: value.email.trim().toLowerCase(), role: value.role})
      } catch (error) {
        return forwardErrorToForm(formApi)(error)
      }
      onOpenChange?.({open: false})
    },
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange} onExitComplete={onExitComplete} className="max-w-md">
      <DialogHeader>
        <DialogTitle>Invite member</DialogTitle>
        <DialogDescription>They will receive an email with a link to join this workspace.</DialogDescription>
      </DialogHeader>

      <form
        ref={formElement}
        noValidate
        className="grid gap-3"
        onSubmit={event => {
          event.preventDefault()
          void form.handleSubmit()
        }}
      >
        <form.AppForm>
          <form.AppField name="email">
            {field => <field.TextField label="Email" type="email" placeholder="jane@example.com" required autoFocus />}
          </form.AppField>
          <form.AppField name="role">{field => <field.SelectField label="Role" options={roleOptions} />}</form.AppField>
          <form.FormError />
          <DialogFooter>
            <form.SubmitButton>Send invitation</form.SubmitButton>
          </DialogFooter>
        </form.AppForm>
      </form>
    </Dialog>
  )
}

export const inviteMemberDialog = createOverlay(InviteMemberDialog)
