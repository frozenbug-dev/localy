import {Camera01Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {createFileRoute, useRouteContext} from '@tanstack/react-router'
import {useRef, type ChangeEvent} from 'react'
import {toast} from 'sonner'
import * as z from 'zod'

import {useAppForm, useFormErrors} from '#/components/form'
import {SettingsCard} from '#/components/layout/settings-card'
import {SettingsHeader} from '#/components/layout/settings-header'
import {SettingsPage} from '#/components/layout/settings-page'
import {Avatar, AvatarFallback, AvatarImage} from '#/components/ui/avatar'
import {Button} from '#/components/ui/button'
import {Spinner} from '#/components/ui/spinner'
import {useProfile, useUploadProfilePicture, useUpdateProfile} from '#/lib/api/profile'

export const Route = createFileRoute('/$workspace/settings/profile')({
  component: RouteComponent,
})

function RouteComponent() {
  const {session} = useRouteContext({from: '/$workspace'})
  const {user, isLoading} = useProfile()
  const {upload, isPending} = useUploadProfilePicture()
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    upload(file, {
      onSuccess: () => toast.success('Profile picture updated'),
      onError: error => toast.error(error.message ?? 'Failed to upload profile picture'),
    })
  }

  return (
    <SettingsPage>
      <SettingsHeader title="Profile" description="Update your personal information." />

      <SettingsCard title="Profile picture" description="JPG or PNG, up to 5 MB.">
        <div className="flex items-center gap-4">
          <Avatar size="lg" className="size-16">
            <AvatarImage src={user?.image || undefined} alt={user?.name ?? session.user.name} />
            <AvatarFallback className="text-lg">{getInitials(user?.name ?? session.user.name)}</AvatarFallback>
          </Avatar>

          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />

          <Button variant="ghost" onClick={() => fileInputRef.current?.click()} isPending={isPending}>
            <HugeiconsIcon icon={Camera01Icon} strokeWidth={2} className="size-4" />
            Change picture
          </Button>
        </div>
      </SettingsCard>

      {isLoading || !user ? (
        <div className="flex justify-center py-8">
          <Spinner className="size-5" />
        </div>
      ) : (
        <ProfileDetailsForm user={user} />
      )}
    </SettingsPage>
  )
}

interface ProfileDetailsFormProps {
  user: {name: string; username?: string | null; displayUsername?: string | null}
}

function ProfileDetailsForm({user}: ProfileDetailsFormProps) {
  const {formElement, forwardErrorToForm} = useFormErrors()
  const {updateProfileAsync} = useUpdateProfile()

  const form = useAppForm({
    defaultValues: {
      name: user.name ?? '',
      username: user.username ?? '',
      displayUsername: user.displayUsername ?? '',
    },
    validators: {
      onSubmit: z.object({
        name: z.string().min(1, 'Name is required'),
        username: z
          .string()
          .min(3, 'Username must be at least 3 characters')
          .max(64, 'Username must be at most 64 characters')
          .regex(/^[a-zA-Z0-9_.]+$/, 'Only letters, numbers, underscores and dots are allowed'),
        displayUsername: z.string().max(64, 'Display username must be at most 64 characters'),
      }),
    },
    async onSubmit({value, formApi}) {
      try {
        await updateProfileAsync({
          name: value.name,
          username: value.username || undefined,
          displayUsername: value.displayUsername || undefined,
        })
      } catch (error) {
        return forwardErrorToForm(formApi)(error)
      }

      toast.success('Profile updated')
    },
  })

  return (
    <SettingsCard title="Account details" description="Update your name, username and display username.">
      <form.AppForm>
        <form
          ref={formElement}
          noValidate
          onSubmit={e => {
            e.preventDefault()
            void form.handleSubmit(e)
          }}
          className="flex flex-col gap-y-4"
        >
          <form.AppField name="name">
            {field => <field.TextField label="Full name" placeholder="Jane Doe" required />}
          </form.AppField>

          <form.AppField name="username">
            {field => (
              <field.TextField
                label="Username"
                placeholder="jane-doe"
                helpText="Used for sign-in. Must be unique."
                maxLength={64}
              />
            )}
          </form.AppField>

          <form.AppField name="displayUsername">
            {field => (
              <field.TextField
                label="Display username"
                placeholder="Jane Doe"
                helpText="How your name appears to others."
                maxLength={64}
              />
            )}
          </form.AppField>

          <form.FormError />

          <form.SubmitButton>Save changes</form.SubmitButton>
        </form>
      </form.AppForm>
    </SettingsCard>
  )
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map(part => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}
