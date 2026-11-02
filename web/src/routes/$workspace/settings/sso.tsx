import {ClipboardCopyIcon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import {createFileRoute, redirect, useRouteContext} from '@tanstack/react-router'
import {useState} from 'react'
import {toast} from 'sonner'
import * as z from 'zod'

import {useAppForm, useFormErrors} from '#/components/form'
import {SettingsCard} from '#/components/layout/settings-card'
import {SettingsHeader} from '#/components/layout/settings-header'
import {SettingsPage} from '#/components/layout/settings-page'
import {Button} from '#/components/ui/button'
import {InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput} from '#/components/ui/input-group'
import {
  useDeleteSsoProvider,
  useRegisterSsoProvider,
  useRequestDomainVerification,
  useSsoProvider,
  useVerifyDomain,
} from '#/lib/api/sso'
import {isWorkspaceAdmin} from '#/lib/auth/use-is-workspace-admin'

export const Route = createFileRoute('/$workspace/settings/sso')({
  beforeLoad({context, params}) {
    if (!isWorkspaceAdmin(context.session.organization.role)) {
      throw redirect({to: '/$workspace/settings/profile', params})
    }
  },
  component: RouteComponent,
})

function RouteComponent() {
  const {formElement, forwardErrorToForm} = useFormErrors()
  const {session} = useRouteContext({from: '/$workspace'})
  const workspace = session.organization.slug

  const callbackUrl = `${location.origin}/api/auth/sso/callback/${workspace}`

  const {provider, isLoading: isProviderLoading} = useSsoProvider(workspace)
  const {registerProviderAsync} = useRegisterSsoProvider()
  const {deleteProvider, isPending: isDeleting} = useDeleteSsoProvider()

  const form = useAppForm({
    defaultValues: {
      issuer: provider?.issuer || '',
      domain: provider?.domain || '',
      clientId: provider?.oidcConfig?.clientIdLastFour || '',
      clientSecret: provider ? '***' : '',
    },
    validators: {
      onSubmit: z.object({
        issuer: z.url('Must be a valid URL').min(1, 'Issuer URL is required'),
        domain: z.string().min(1, 'Domain is required'),
        clientId: z.string().min(1, 'Client ID is required'),
        clientSecret: z.string().min(1, 'Client Secret is required'),
      }),
    },
    async onSubmit({value, formApi}) {
      try {
        await registerProviderAsync({
          providerId: workspace,
          organizationId: session.organization.id,
          issuer: value.issuer,
          domain: value.domain,
          oidcConfig: {
            clientId: value.clientId,
            clientSecret: value.clientSecret,
          },
        })
      } catch (error) {
        return forwardErrorToForm(formApi)(error)
      }

      toast.success('OIDC provider registered successfully')
      formApi.reset()
    },
  })

  return (
    <SettingsPage>
      <SettingsHeader
        title="Single Sign-On"
        description="Configure an OpenID Connect provider for your workspace to enable SSO."
      />

      <SettingsCard
        title="For your IdP"
        description="Use the following callback URL below in your Identity Provider dashboard."
      >
        <InputGroup>
          <InputGroupInput readOnly value={callbackUrl} />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              onClick={() => {
                void navigator.clipboard.writeText(callbackUrl)
                toast.success('Copied to clipboard')
              }}
            >
              <HugeiconsIcon icon={ClipboardCopyIcon} strokeWidth={2} className="size-4" />
              Copy
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </SettingsCard>

      <SettingsCard
        title="IdP Configuration"
        description="The following details should be provided by your Identity Provider."
      >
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
            <form.AppField name="issuer">
              {field => (
                <field.TextField
                  label="Issuer URL"
                  type="url"
                  placeholder="https://accounts.google.com"
                  helpText="The OIDC issuer URL. Discovery is performed automatically."
                  required
                  disabled={!!provider}
                />
              )}
            </form.AppField>

            <form.AppField name="domain">
              {field => (
                <field.TextField
                  label="Domain"
                  placeholder="company.com"
                  helpText="Email domain that should use this SSO provider."
                  required
                  disabled={!!provider}
                />
              )}
            </form.AppField>

            <form.AppField name="clientId">
              {field => (
                <field.TextField label="Client ID" placeholder="your-client-id" required disabled={!!provider} />
              )}
            </form.AppField>

            <form.AppField name="clientSecret">
              {field => (
                <field.TextField
                  label="Client Secret"
                  type="password"
                  placeholder="your-client-secret"
                  required
                  disabled={!!provider}
                />
              )}
            </form.AppField>

            <form.FormError />

            <form.SubmitButton>Save</form.SubmitButton>
          </form>
        </form.AppForm>
      </SettingsCard>

      <DomainVerification
        workspace={workspace}
        domain={provider?.domain}
        isVerified={provider?.domainVerified ?? false}
        disabled={isProviderLoading || !provider}
      />

      {provider && !isProviderLoading && (
        <SettingsCard
          title="Remove Provider"
          description="Permanently remove this SSO provider. Users will no longer be able to sign in via SSO."
        >
          <Button
            variant="destructive"
            onClick={() => {
              deleteProvider(workspace, {
                onSuccess: () => toast.success('SSO provider removed'),
                onError: error => toast.error(error.message ?? 'Failed to remove SSO provider'),
              })
            }}
            isPending={isDeleting}
          >
            Remove SSO Provider
          </Button>
        </SettingsCard>
      )}
    </SettingsPage>
  )
}

function DomainVerification({
  workspace,
  domain,
  isVerified,
  disabled,
}: {
  workspace: string
  domain?: string
  isVerified: boolean
  disabled: boolean
}) {
  const [tokenRequested, setTokenRequested] = useState(false)
  const [verificationToken, setVerificationToken] = useState<string | null>(null)

  const {requestVerificationToken, isPending: isRequesting} = useRequestDomainVerification()
  const {verifyDomain, isPending: isVerifying} = useVerifyDomain()

  const title = 'Verify Domain'

  if (!domain) {
    return (
      <SettingsCard
        title={title}
        description="Once an IdP is configured, you can verify your domain so new users with this email domain are automatically added to your organization."
      >
        <p className="text-muted-foreground/60 text-sm">
          Domain verification will be available after saving an IdP configuration.
        </p>
      </SettingsCard>
    )
  }

  const dnsHost = `_localy_token-${workspace}.${domain}`
  const dnsValue = `_localy_token-${workspace}=${verificationToken}`

  return (
    <SettingsCard
      title={title}
      description="You can verify your domain so new users with this email domain are automatically added to your organization."
    >
      <div className="flex flex-col gap-y-4">
        {isVerified ? (
          <p className="text-sm">
            Domain <span className="font-medium">{domain}</span> has been verified.
          </p>
        ) : !tokenRequested ? (
          <Button
            onClick={() =>
              requestVerificationToken(workspace, {
                onSuccess: data => {
                  toast.success('Verification token requested')
                  setVerificationToken(data.domainVerificationToken)
                  setTokenRequested(true)
                },
                onError: error => {
                  toast.error(error.message ?? 'Failed to request verification token')
                },
              })
            }
            variant="secondary"
            isPending={isRequesting}
            disabled={disabled}
          >
            Request Verification Token
          </Button>
        ) : (
          <>
            <p className="text-muted-foreground text-sm">
              Create the following TXT record in your DNS settings, then verify:
            </p>

            <div className="flex flex-col gap-y-1">
              <span className="text-muted-foreground text-xs font-medium">Name/Host</span>
              <InputGroup>
                <InputGroupInput readOnly value={dnsHost} />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    onClick={() => {
                      void navigator.clipboard.writeText(dnsHost)
                      toast.success('Copied to clipboard')
                    }}
                  >
                    <HugeiconsIcon icon={ClipboardCopyIcon} strokeWidth={2} className="size-4" />
                    Copy
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </div>

            {verificationToken && (
              <div className="flex flex-col gap-y-1">
                <span className="text-muted-foreground text-xs font-medium">Value</span>
                <InputGroup>
                  <InputGroupInput readOnly value={dnsValue} />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      onClick={() => {
                        void navigator.clipboard.writeText(dnsValue)
                        toast.success('Copied to clipboard')
                      }}
                    >
                      <HugeiconsIcon icon={ClipboardCopyIcon} strokeWidth={2} className="size-4" />
                      Copy
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
              </div>
            )}

            <Button
              onClick={() => {
                verifyDomain(workspace, {
                  onError: error => {
                    toast.error(error.message ?? 'Domain verification failed')
                  },
                })
              }}
              isPending={isVerifying}
              disabled={disabled}
            >
              Verify Now
            </Button>
          </>
        )}
      </div>
    </SettingsCard>
  )
}
