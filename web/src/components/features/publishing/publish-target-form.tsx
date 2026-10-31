import {publishPathPresets} from 'server/zero/schema'
import * as z from 'zod'

import {useAppForm, useFormErrors} from '#/components/form'
import {DialogFooter} from '#/components/ui/dialog'
import type {PublishTargetUpdateInput} from '#/lib/api/publishing'

export interface PublishTargetFormValues {
  name: string
  pathPreset: (typeof publishPathPresets)[number]
  endpoint: string
  region: string
  bucket: string
  basePath: string
  forcePathStyle: boolean
  accessKeyId: string
  secretAccessKey: string
}

export const emptyPublishTargetValues: PublishTargetFormValues = {
  name: '',
  pathPreset: 'tolgee',
  endpoint: '',
  region: 'auto',
  bucket: '',
  basePath: '',
  forcePathStyle: false,
  accessKeyId: '',
  secretAccessKey: '',
}

const pathPresetOptions = [{id: 'tolgee', label: 'Tolgee: en.json, common/en.json'}] satisfies {
  id: (typeof publishPathPresets)[number]
  label: string
}[]

function publishTargetSchema(isSecretRequired: boolean) {
  return z.object({
    name: z.string().trim().min(1, 'Name is required.'),
    pathPreset: z.enum(publishPathPresets),
    endpoint: z.union([z.literal(''), z.url('Use a full URL, e.g. https://<account>.r2.cloudflarestorage.com.')]),
    region: z.string().trim().min(1, 'Region is required.'),
    bucket: z.string().trim().min(1, 'Bucket is required.'),
    basePath: z.string().trim(),
    forcePathStyle: z.boolean(),
    accessKeyId: z.string().trim().min(1, 'Access key ID is required.'),
    secretAccessKey: isSecretRequired ? z.string().min(1, 'Secret access key is required.') : z.string(),
  })
}

/** Blank optional fields are left out; a blank secret keeps the stored one when editing. */
export function toPublishTargetBody(values: PublishTargetFormValues) {
  return {
    name: values.name,
    pathPreset: values.pathPreset,
    provider: 's3',
    config: {
      endpoint: values.endpoint || undefined,
      region: values.region,
      bucket: values.bucket,
      basePath: values.basePath,
      forcePathStyle: values.forcePathStyle,
      accessKeyId: values.accessKeyId,
      secretAccessKey: values.secretAccessKey || undefined,
    },
  } satisfies PublishTargetUpdateInput
}

interface PublishTargetFormProps {
  defaultValues: PublishTargetFormValues
  /** When editing, the stored secret is kept if the field is left blank. */
  isEditing: boolean
  submitLabel: string
  onSubmit: (values: PublishTargetFormValues) => Promise<void>
}

/** S3-compatible storage settings, shared by the create and edit dialogs. */
export function PublishTargetForm({defaultValues, isEditing, submitLabel, onSubmit}: PublishTargetFormProps) {
  const {formElement, forwardErrorToForm} = useFormErrors()

  const form = useAppForm({
    defaultValues,
    validators: {onSubmit: publishTargetSchema(!isEditing)},
    async onSubmit({value, formApi}) {
      try {
        await onSubmit(value)
      } catch (error) {
        forwardErrorToForm(formApi)(error)
      }
    },
  })

  return (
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
        <form.AppField name="name">
          {field => <field.TextField label="Name" placeholder="Production CDN" autoFocus />}
        </form.AppField>
        <form.AppField name="pathPreset">
          {field => (
            <field.SelectField
              label="File layout"
              options={pathPresetOptions}
              helpText="Where each language and namespace is written."
            />
          )}
        </form.AppField>

        <form.AppField name="endpoint">
          {field => (
            <field.TextField
              label="Endpoint"
              type="url"
              placeholder="https://s3.eu-central-1.amazonaws.com"
              helpText="Leave blank for AWS S3. Required for R2, MinIO and other S3-compatible storages."
            />
          )}
        </form.AppField>
        <div className="grid grid-cols-2 gap-3">
          <form.AppField name="bucket">
            {field => <field.TextField label="Bucket" placeholder="translations" />}
          </form.AppField>
          <form.AppField name="region">{field => <field.TextField label="Region" placeholder="auto" />}</form.AppField>
        </div>
        <form.AppField name="basePath">
          {field => (
            <field.TextField label="Base path" placeholder="i18n/web" helpText="Optional folder for the files." />
          )}
        </form.AppField>
        <form.AppField name="forcePathStyle">
          {field => (
            <field.CheckboxField
              label="Use path-style URLs"
              helpText="Needed by MinIO and some other S3-compatible storages."
            />
          )}
        </form.AppField>

        <form.AppField name="accessKeyId">
          {field => <field.TextField label="Access key ID" autoComplete="off" />}
        </form.AppField>
        <form.AppField name="secretAccessKey">
          {field => (
            <field.TextField
              label="Secret access key"
              type="password"
              autoComplete="new-password"
              placeholder={isEditing ? '••••••••' : undefined}
              helpText={isEditing ? 'Leave blank to keep the current value.' : 'Stored encrypted.'}
            />
          )}
        </form.AppField>

        <form.FormError />
        <DialogFooter>
          <form.SubmitButton>{submitLabel}</form.SubmitButton>
        </DialogFooter>
      </form.AppForm>
    </form>
  )
}
