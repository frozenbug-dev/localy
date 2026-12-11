import {lookup} from 'node:dns/promises'

import {isPublicRoutableHost} from '@better-auth/core/utils/host'
import {APIError} from 'better-auth/api'

// Registering an OIDC provider fetches its discovery document, and the SSO plugin only fetches URLs that are in
// `trustedOrigins`. Every identity provider lives on its own origin (Google alone spreads its endpoints across
// three), so registration trusts any https origin, and this module keeps that from reaching internal hosts.

const SSO_REGISTRATION_PATH = '/api/auth/sso/register'

/** Origins trusted while registering a provider: any https origin, see `assertPublicIdentityProvider`. */
export const SSO_REGISTRATION_TRUSTED_ORIGIN = 'https://*'

/** Matches the path exactly: a substring check would also match `?x=/sso/register` on any other endpoint. */
export function isSsoRegistrationRequest(request: Request | undefined) {
  return request?.method === 'POST' && new URL(request.url).pathname === SSO_REGISTRATION_PATH
}

/**
 * Before-hook for `/sso/register`: the URLs fetched during registration must be https and resolve to public
 * addresses. The plugin skips its own private-host check for trusted origins, which here means every https origin.
 */
export async function assertPublicIdentityProvider(body: {
  issuer?: unknown
  oidcConfig?: {discoveryEndpoint?: unknown}
}) {
  const fetchedUrls = [body.issuer, body.oidcConfig?.discoveryEndpoint].filter(url => url !== undefined)

  for (const url of fetchedUrls) {
    await assertPublicHttpsUrl(url)
  }
}

/**
 * Whether an SSO user's email is on a domain its provider proved to own (a DNS record, see the SSO settings page).
 * The identity provider vouches for such addresses, so they need no confirmation email; the SSO plugin's own
 * check isn't exported, so this mirrors it, comma-separated domains and subdomains included.
 */
export function isEmailOnVerifiedDomain(email: string, provider: {domain: string; domainVerified?: boolean}) {
  const emailDomain = email.split('@')[1]?.trim().toLowerCase()
  if (!emailDomain || provider.domainVerified !== true) return false

  return provider.domain
    .split(',')
    .map(domain => domain.trim().toLowerCase())
    .some(domain => domain && (emailDomain === domain || emailDomain.endsWith(`.${domain}`)))
}

async function assertPublicHttpsUrl(value: unknown) {
  const url = URL.parse(String(value))

  if (url?.protocol !== 'https:') {
    throw new APIError('BAD_REQUEST', {message: `The identity provider URL must use https: ${String(value)}`})
  }

  if (!(await resolvesToPublicAddresses(url.hostname))) {
    throw new APIError('BAD_REQUEST', {
      message: `The identity provider must be reachable on the public internet: ${url.hostname}`,
    })
  }
}

/** False for private, loopback, link-local and cloud-metadata hosts, and for names that don't resolve. */
async function resolvesToPublicAddresses(hostname: string) {
  // URL keeps IPv6 literals in brackets.
  const host = hostname.replace(/^\[(.*)\]$/, '$1')
  if (!isPublicRoutableHost(host)) return false

  try {
    const addresses = await lookup(host, {all: true})
    return addresses.every(({address}) => isPublicRoutableHost(address))
  } catch {
    return false
  }
}
