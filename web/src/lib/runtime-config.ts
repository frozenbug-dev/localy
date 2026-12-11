declare global {
  interface Window {
    /** Set by `/config.js`, which Caddy serves from its environment (see web/docker/Caddyfile). */
    LOCALY_CONFIG?: {authMethods?: string}
  }
}

const AUTH_METHODS = ['email', 'google', 'sso'] as const

export type AuthMethod = (typeof AUTH_METHODS)[number]

const enabledAuthMethods = parseAuthMethods(window.LOCALY_CONFIG?.authMethods)

/** Whether the sign-in and register screens offer this method (`AUTH_METHODS`, comma-separated). */
export function isAuthMethodEnabled(method: AuthMethod) {
  return enabledAuthMethods.includes(method)
}

/** Unknown names are ignored; an empty or entirely unknown list offers every method rather than none. */
function parseAuthMethods(value: string | undefined): AuthMethod[] {
  const requested = (value ?? '').split(',').map(method => method.trim().toLowerCase())
  const enabled = AUTH_METHODS.filter(method => requested.includes(method))

  if (enabled.length === 0) {
    if (value?.trim()) console.warn(`AUTH_METHODS "${value}" names no known method; offering all of them.`)
    return [...AUTH_METHODS]
  }

  return enabled
}
