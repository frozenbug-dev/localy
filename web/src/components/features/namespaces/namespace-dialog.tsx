import type {Namespace} from 'server/zero/schema'
import {uuidv7} from 'uuidv7'
import * as z from 'zod'

import {useAppForm} from '#/components/form'
import {Dialog, DialogFooter, DialogHeader, DialogTitle} from '#/components/ui/dialog'
import {createOverlay, type CreateOverlayProps} from '#/hooks/use-overlay.tsx'
import {useZero} from '#/lib/zero/use-zero'

import {useCurrentProject} from '../projects/current-project'

const NamespaceFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required.')
    .regex(/^[\w.-]+$/, 'Use letters, numbers, dots, dashes and underscores.'),
})

interface NamespaceDialogProps {
  /** Renames this namespace when given, creates a new one otherwise. */
  namespace?: Namespace
}

function NamespaceDialog({open, onOpenChange, onExitComplete, namespace}: CreateOverlayProps & NamespaceDialogProps) {
  const {project} = useCurrentProject()
  const {mutators, attemptMutation} = useZero()

  const form = useAppForm({
    defaultValues: {name: namespace?.name ?? ''},
    validators: {onSubmit: NamespaceFormSchema},
    async onSubmit({value}) {
      const mutation = namespace
        ? mutators.namespaces.rename({id: namespace.id, name: value.name})
        : mutators.namespaces.create({id: uuidv7(), projectId: project.id, name: value.name})

      const saved = await attemptMutation(mutation, async () => true)
      if (saved) onOpenChange?.({open: false})
    },
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange} onExitComplete={onExitComplete} className="max-w-sm">
      <DialogHeader>
        <DialogTitle>{namespace ? 'Rename namespace' : 'New namespace'}</DialogTitle>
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
            {field => <field.TextField label="Name" placeholder="checkout" autoFocus />}
          </form.AppField>
          <form.FormError />
          <DialogFooter>
            <form.SubmitButton>{namespace ? 'Save' : 'Create namespace'}</form.SubmitButton>
          </DialogFooter>
        </form.AppForm>
      </form>
    </Dialog>
  )
}

export const namespaceDialog = createOverlay(NamespaceDialog)
