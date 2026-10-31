import {useSearch} from '@tanstack/react-router'

import {Alert, AlertDescription} from '#/components/ui/alert'
import {Button} from '#/components/ui/button'
import {Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle} from '#/components/ui/card'
import {Spinner} from '#/components/ui/spinner'
import {useOAuthClient, useOAuthConsent} from '#/lib/api/oauth'

/** What each requested scope lets the app do, in the words shown on the consent screen. */
const scopeDescriptions: Record<string, string> = {
  openid: 'Confirm who you are',
  profile: 'See your name and email address',
  offline_access: 'Stay connected without asking you to sign in again',
  'localy:read': 'Read your workspaces, projects, keys and translations',
  'localy:write': 'Change keys and translations, add languages and publish, as far as your project roles allow',
}

/** Asks the signed-in user whether an app (usually an MCP client like an AI assistant) may act for them. */
export function OAuthConsent() {
  const {client_id: clientId, scope} = useSearch({from: '/oauth/consent'})
  const {client, error, isPending} = useOAuthClient(clientId)
  const {answer, isPending: isAnswering, error: answerError} = useOAuthConsent()
  const scopes = scope?.split(' ').filter(Boolean) ?? []
  const clientName = client?.client_name ?? 'An application'

  return (
    <div className="flex min-h-svh w-full flex-col items-center justify-center p-4">
      <h1 className="mb-16 text-2xl font-bold">Localy</h1>

      <Card className="w-full max-w-md">
        {isPending ? (
          <CardContent className="flex justify-center py-12">
            <Spinner />
          </CardContent>
        ) : (
          <>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {client?.logo_uri && <img src={client.logo_uri} alt="" className="size-6 rounded" />}
                {clientName} wants to access your Localy account
              </CardTitle>
              <CardDescription>It will act as you. Only allow apps you trust.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error.message}</AlertDescription>
                </Alert>
              )}
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {scopes.map(name => (
                  <li key={name}>{scopeDescriptions[name] ?? name}</li>
                ))}
              </ul>
              {answerError && (
                <Alert variant="destructive">
                  <AlertDescription>{answerError.message}</AlertDescription>
                </Alert>
              )}
            </CardContent>
            <CardFooter className="justify-end gap-2">
              <Button variant="outline" isDisabled={isAnswering} onPress={() => answer(false)}>
                Deny
              </Button>
              <Button isDisabled={isAnswering || !!error} onPress={() => answer(true)}>
                Allow
              </Button>
            </CardFooter>
          </>
        )}
      </Card>
    </div>
  )
}
