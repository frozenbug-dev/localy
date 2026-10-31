import type {ReactNode} from 'react'

import {BrandMark} from '#/components/blocks/brand-mark'
import {LanguageFlag} from '#/components/blocks/language-flag'

/**
 * Layout of the signed-out and onboarding screens (sign in, register, verify, /start, /new):
 * the form on the left, a product panel on the right on wide screens.
 */
export function AuthShell({children}: {children: ReactNode}) {
  return (
    <div className="grid min-h-svh bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col px-6 py-8 sm:px-10">
        <BrandMark />
        <main className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm">{children}</div>
        </main>
      </div>
      <ProductPanel />
    </div>
  )
}

/** Title and intro of an auth screen. */
export function AuthPageHeader({title, description}: {title: string; description?: ReactNode}) {
  return (
    <header className="mb-8 space-y-2">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
    </header>
  )
}

/** The line under an auth screen, e.g. "No account? Create one". */
export function AuthPageFooter({children}: {children: ReactNode}) {
  return <p className="mt-8 text-center text-sm text-muted-foreground">{children}</p>
}

const SAMPLE_TRANSLATIONS = [
  {code: 'en-US', value: 'Pay now'},
  {code: 'de', value: 'Jetzt bezahlen'},
  {code: 'fr', value: 'Payer maintenant'},
  {code: 'es', value: 'Pagar ahora'},
  {code: 'ja', value: '今すぐ支払う'},
]

function ProductPanel() {
  return (
    <aside className="relative hidden overflow-hidden border-l bg-muted/60 lg:flex lg:flex-col lg:items-center lg:justify-center lg:p-12">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] [background-size:20px_20px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
      />

      <div className="relative w-full max-w-sm space-y-10">
        <div aria-hidden className="rounded-xl border bg-card shadow-sm">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <code className="font-mono text-xs text-foreground">checkout.pay_button</code>
            <span className="text-xs text-muted-foreground">5 languages</span>
          </div>
          <ul className="divide-y">
            {SAMPLE_TRANSLATIONS.map(translation => (
              <li key={translation.code} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                <LanguageFlag code={translation.code} />
                <span className="w-12 font-mono text-xs text-muted-foreground">{translation.code}</span>
                <span>{translation.value}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2">
          <p className="text-lg font-semibold tracking-tight">Every string, in every language, in sync.</p>
          <p className="text-sm text-muted-foreground">
            Translate together in real time, and publish to your CDN the moment something changes.
          </p>
        </div>
      </div>
    </aside>
  )
}
