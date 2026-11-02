import {
  appearanceColors,
  DEFAULT_NAMESPACE_COLOR,
  DEFAULT_NAMESPACE_ICON,
  namespaceIcons,
  type Namespace,
} from 'server/zero/schema'
import {uuidv7} from 'uuidv7'
import * as z from 'zod'

import {namespaceIconOptions} from '#/components/blocks/appearance/namespace-icons'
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
  appearance: z.object({icon: z.enum(namespaceIcons), color: z.enum(appearanceColors)}),
})

interface NamespaceDialogProps {
  /** Edits this namespace when given, creates a new one otherwise. */
  namespace?: Namespace
}

function NamespaceDialog({open, onOpenChange, onExitComplete, namespace}: CreateOverlayProps & NamespaceDialogProps) {
  const {project} = useCurrentProject()
  const {mutators, attemptMutation} = useZero()

  const form = useAppForm({
    defaultValues: {
      name: namespace?.name ?? '',
      appearance: {
        icon: namespace?.icon ?? DEFAULT_NAMESPACE_ICON,
        color: namespace?.color ?? DEFAULT_NAMESPACE_COLOR,
      },
    },
    validators: {onSubmit: NamespaceFormSchema},
    async onSubmit({value}) {
      const fields = {name: value.name, ...value.appearance}
      const mutation = namespace
        ? mutators.namespaces.update({id: namespace.id, ...fields})
        : mutators.namespaces.create({id: uuidv7(), projectId: project.id, ...fields})

      const saved = await attemptMutation(mutation, async () => true)
      if (saved) onOpenChange?.({open: false})
    },
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange} onExitComplete={onExitComplete} className="max-w-sm">
      <DialogHeader>
        <DialogTitle>{namespace ? 'Edit namespace' : 'New namespace'}</DialogTitle>
      </DialogHeader>

      <form
        className="grid gap-3"
        onSubmit={event => {
          event.preventDefault()
          void form.handleSubmit()
        }}
      >
        <form.AppForm>
          <div className="flex items-start gap-2">
            {/* The tile is 32px tall and the input 36px; the offset centers the tile on the input. */}
            <div className="pt-0.5">
              <form.AppField name="appearance">
                {field => <field.IconColorField label="Namespace icon and color" icons={namespaceIconOptions} />}
              </form.AppField>
            </div>
            <form.AppField name="name">
              {field => <field.TextField label="Name" hideLabel placeholder="checkout" autoFocus className="flex-1" />}
            </form.AppField>
          </div>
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
