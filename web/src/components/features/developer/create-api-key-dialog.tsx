import {useState} from 'react'
import * as z from 'zod'

import {CopyField} from '#/components/blocks/copy-field'
import {useAppForm, useFormErrors} from '#/components/form'
import {Alert, AlertDescription} from '#/components/ui/alert'
import {Button} from '#/components/ui/button'
import {Dialog, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from '#/components/ui/dialog'
import {createOverlay, type CreateOverlayProps} from '#/hooks/use-overlay.tsx'
import {useCreateApiKey} from '#/lib/api/api-keys'

const ApiKeyFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.').max(64, 'Use at most 64 characters.'),
})

interface CreateApiKeyDialogProps {
  projectId: string
  projectName: string
}

/** Names the key, then shows its secret once: better-auth stores only a hash. */
function CreateApiKeyDialog({
  open,
  onOpenChange,
  onExitComplete,
  projectId,
  projectName,
}: CreateOverlayProps & CreateApiKeyDialogProps) {
  const [secret, setSecret] = useState<string>()

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      onExitComplete={onExitComplete}
      // Closing by accident would lose the secret.
      isDismissable={!secret}
      className="max-w-md"
    >
      {secret ? (
        <CreatedApiKey secret={secret} onDone={() => onOpenChange?.({open: false})} />
      ) : (
        <ApiKeyForm projectId={projectId} projectName={projectName} onCreated={setSecret} />
      )}
    </Dialog>
  )
}

function ApiKeyForm({
  projectId,
  projectName,
  onCreated,
}: CreateApiKeyDialogProps & {onCreated: (secret: string) => void}) {
  const {createApiKeyAsync} = useCreateApiKey()
  const {forwardErrorToForm} = useFormErrors()

  const form = useAppForm({
    defaultValues: {name: ''},
    validators: {onSubmit: ApiKeyFormSchema},
    async onSubmit({value, formApi}) {
      try {
        onCreated(await createApiKeyAsync({projectId, name: value.name.trim()}))
      } catch (error) {
        return forwardErrorToForm(formApi)(error)
      }
    },
  })

  return (
    <>
      <DialogHeader>
        <DialogTitle>New API key</DialogTitle>
        <DialogDescription>
          The key acts as you in {projectName}: it can do what you can do there, and stops working if you lose access.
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
          <form.AppField name="name">
            {field => <field.TextField label="Name" placeholder="Local development" autoFocus />}
          </form.AppField>
          <form.FormError />
          <DialogFooter>
            <form.SubmitButton>Create key</form.SubmitButton>
          </DialogFooter>
        </form.AppForm>
      </form>
    </>
  )
}

function CreatedApiKey({secret, onDone}: {secret: string; onDone: () => void}) {
  return (
    <>
      <DialogHeader>
        <DialogTitle>Copy your API key</DialogTitle>
      </DialogHeader>

      <div className="grid gap-3">
        <CopyField value={secret} label="API key" />
        <Alert>
          <AlertDescription>
            This is the only time the key is shown. Keep it out of production builds: anyone with the key can edit
            translations as you.
          </AlertDescription>
        </Alert>
      </div>

      <DialogFooter>
        <Button onPress={onDone}>Done</Button>
      </DialogFooter>
    </>
  )
}

export const createApiKeyDialog = createOverlay(CreateApiKeyDialog)
