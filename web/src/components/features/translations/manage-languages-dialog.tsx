import {Delete02Icon, StarIcon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {useRef} from 'react'
import type {Language} from 'server/zero/schema'
import {uuidv7} from 'uuidv7'
import * as z from 'zod'

import {RowActionsMenu} from '#/components/blocks/row-actions-menu'
import {useAppForm} from '#/components/form'
import {confirmDialog} from '#/components/shared/confirm-dialog'
import {Badge} from '#/components/ui/badge'
import {Dialog, DialogDescription, DialogHeader, DialogTitle} from '#/components/ui/dialog'
import {DropdownMenuItem} from '#/components/ui/dropdown-menu'
import {createOverlay, type CreateOverlayProps} from '#/hooks/use-overlay.tsx'
import {useZero} from '#/lib/zero/use-zero'

import {useCurrentProject} from '../projects/current-project'

function ManageLanguagesDialog({open, onOpenChange, onExitComplete}: CreateOverlayProps) {
  const {project} = useCurrentProject()

  return (
    <Dialog open={open} onOpenChange={onOpenChange} onExitComplete={onExitComplete} className="max-w-md">
      <DialogHeader>
        <DialogTitle>Languages</DialogTitle>
        <DialogDescription>The base language is the source the other languages are translated from.</DialogDescription>
      </DialogHeader>

      <ul className="divide-y rounded-lg border">
        {project.languages.map(language => (
          <LanguageRow key={language.id} language={language} />
        ))}
      </ul>

      <AddLanguageForm projectId={project.id} />
    </Dialog>
  )
}

function LanguageRow({language}: {language: Language}) {
  const {mutators, attemptMutation} = useZero()

  async function deleteLanguage() {
    const result = await confirmDialog.open(`delete-language-${language.id}`, {
      title: 'Delete language',
      description: `Delete ${language.name} and all of its translations?`,
      confirmLabel: 'Delete',
      variant: 'destructive',
    })
    if (result !== 'confirmed') return

    await attemptMutation(mutators.languages.delete({id: language.id}), async () => undefined)
  }

  return (
    <li className="flex h-9 items-center gap-2 px-3 text-sm">
      <span className="text-muted-foreground w-14 font-mono text-xs">{language.code}</span>
      <span className="flex-1 truncate">{language.name}</span>
      {language.isBase && <Badge variant="outline">Base</Badge>}
      {!language.isBase && (
        <RowActionsMenu label={`Actions for ${language.name}`}>
          <DropdownMenuItem
            onClick={() => void attemptMutation(mutators.languages.setBase({id: language.id}), async () => undefined)}
          >
            <HugeiconsIcon icon={StarIcon} />
            Make base language
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onClick={() => void deleteLanguage()}>
            <HugeiconsIcon icon={Delete02Icon} />
            Delete
          </DropdownMenuItem>
        </RowActionsMenu>
      )}
    </li>
  )
}

const AddLanguageSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/, 'Use a code like en or de-AT.'),
  name: z.string().trim().min(1, 'Name is required.'),
})

function AddLanguageForm({projectId}: {projectId: string}) {
  const {mutators, attemptMutation} = useZero()
  const codeInputRef = useRef<HTMLInputElement>(null)

  const form = useAppForm({
    defaultValues: {code: '', name: ''},
    validators: {onSubmit: AddLanguageSchema},
    async onSubmit({value, formApi}) {
      const added = await attemptMutation(
        mutators.languages.create({id: uuidv7(), projectId, code: value.code, name: value.name}),
        async () => true
      )
      if (!added) return
      formApi.reset()
      codeInputRef.current?.focus()
    },
  })

  return (
    <form
      className="grid grid-cols-[6rem_1fr_auto] items-start gap-2"
      onSubmit={event => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <form.AppForm>
        <form.AppField name="code">
          {field => <field.TextField ref={codeInputRef} label="Code" hideLabel placeholder="de-AT" />}
        </form.AppField>
        <form.AppField name="name">
          {field => <field.TextField label="Name" hideLabel placeholder="German (Austria)" />}
        </form.AppField>
        <form.SubmitButton variant="outline">Add</form.SubmitButton>
      </form.AppForm>
    </form>
  )
}

export const manageLanguagesDialog = createOverlay(ManageLanguagesDialog)
