import {CopyField} from '#/components/blocks/copy-field'
import {SettingsCard} from '#/components/layout/settings-card'

/** Must match where the server mounts its Tolgee-compatible API; the SDK appends `/v2/...` itself. */
const TOLGEE_API_PATH = '/api/tolgee'

export function SdkSetupGuide() {
  const apiUrl = new URL(TOLGEE_API_PATH, location.origin).toString()

  return (
    <SettingsCard
      title="Tolgee SDK"
      description="Localy speaks the Tolgee API, so the Tolgee JS SDK can load translations and edit them in context: Alt-click a text in your app to translate it."
    >
      <div className="grid gap-4 text-sm">
        <div className="grid gap-1.5">
          <span className="text-muted-foreground text-xs font-medium">API URL</span>
          <CopyField value={apiUrl} label="API URL" />
        </div>

        <div className="grid gap-1.5">
          <span className="text-muted-foreground text-xs font-medium">Setup</span>
          <pre className="bg-muted overflow-x-auto rounded-lg p-3 text-xs">
            <code>{setupSnippet(apiUrl)}</code>
          </pre>
          <p className="text-muted-foreground text-xs">
            Localy stores ICU messages, so use <code>FormatIcu</code> from <code>@tolgee/format-icu</code>. In
            production, leave the API key out and load the files from a publish target with <code>BackendFetch</code>.
          </p>
        </div>
      </div>
    </SettingsCard>
  )
}

function setupSnippet(apiUrl: string) {
  return `import {BackendFetch, DevTools, Tolgee} from '@tolgee/web'
import {FormatIcu} from '@tolgee/format-icu'

export const tolgee = Tolgee()
  .use(DevTools())
  .use(FormatIcu())
  .use(BackendFetch({prefix: 'https://your-cdn.example.com'}))
  .init({
    language: 'en',
    apiUrl: '${apiUrl}',
    // Development only: a key from above, e.g. in .env.local
    apiKey: import.meta.env.VITE_TOLGEE_API_KEY,
  })`
}
