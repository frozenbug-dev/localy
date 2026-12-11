import {describe, expect, test} from 'vitest'

import {assertPublicIdentityProvider, isEmailOnVerifiedDomain, isSsoRegistrationRequest} from './sso'

describe('isSsoRegistrationRequest', () => {
  test('matches a POST to the registration endpoint', () => {
    expect(isSsoRegistrationRequest(new Request('https://localy.dev/api/auth/sso/register', {method: 'POST'}))).toBe(
      true
    )
  })

  test('does not match the path elsewhere in the URL', () => {
    const request = new Request('https://localy.dev/api/auth/sign-in/social?x=/sso/register', {method: 'POST'})
    expect(isSsoRegistrationRequest(request)).toBe(false)
  })

  test('does not match other methods or a missing request', () => {
    expect(isSsoRegistrationRequest(new Request('https://localy.dev/api/auth/sso/register'))).toBe(false)
    expect(isSsoRegistrationRequest(undefined)).toBe(false)
  })
})

describe('assertPublicIdentityProvider', () => {
  test('accepts a public https issuer', async () => {
    await expect(assertPublicIdentityProvider({issuer: 'https://1.1.1.1'})).resolves.toBeUndefined()
  })

  test.each([
    ['plain http', 'http://1.1.1.1'],
    ['not a URL', 'accounts.example.com'],
    ['cloud metadata', 'https://169.254.169.254/latest'],
    ['private network', 'https://10.0.0.5'],
    ['loopback name', 'https://localhost:5432'],
    ['IPv6 loopback', 'https://[::1]'],
    ['unresolvable name', 'https://does-not-exist.invalid'],
  ])('rejects an issuer on %s', async (_case, issuer) => {
    await expect(assertPublicIdentityProvider({issuer})).rejects.toThrow()
  })

  test('also checks an explicit discovery endpoint', async () => {
    await expect(
      assertPublicIdentityProvider({
        issuer: 'https://1.1.1.1',
        oidcConfig: {discoveryEndpoint: 'https://127.0.0.1/.well-known/openid-configuration'},
      })
    ).rejects.toThrow()
  })
})

describe('isEmailOnVerifiedDomain', () => {
  const provider = {domain: 'acme.com', domainVerified: true}

  test('accepts the domain and its subdomains, ignoring case', () => {
    expect(isEmailOnVerifiedDomain('jane@acme.com', provider)).toBe(true)
    expect(isEmailOnVerifiedDomain('Jane@EU.Acme.com', provider)).toBe(true)
  })

  test('accepts any of several comma-separated domains', () => {
    expect(isEmailOnVerifiedDomain('jane@acme.io', {domain: 'acme.com, acme.io', domainVerified: true})).toBe(true)
  })

  test('rejects other domains, including ones that only end the same way', () => {
    expect(isEmailOnVerifiedDomain('jane@gmail.com', provider)).toBe(false)
    expect(isEmailOnVerifiedDomain('jane@notacme.com', provider)).toBe(false)
  })

  test('rejects everything while the domain is unverified', () => {
    expect(isEmailOnVerifiedDomain('jane@acme.com', {domain: 'acme.com', domainVerified: false})).toBe(false)
    expect(isEmailOnVerifiedDomain('jane@acme.com', {domain: 'acme.com'})).toBe(false)
  })
})
