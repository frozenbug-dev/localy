import {symmetricDecrypt, symmetricEncrypt} from 'better-auth/crypto'

import type {PublishProvider} from '../../db/tables/publish-presets'
import {ENV} from '../../env'
import {providers} from './providers'

type TargetConfig = Record<string, unknown>

/**
 * Encrypts the provider's secret fields with the auth secret. A secret missing from `config`
 * (left blank when editing) keeps its value from `storedConfig`, which is already encrypted.
 */
export async function encryptConfigSecrets(
  provider: PublishProvider,
  {config, storedConfig}: {config: TargetConfig; storedConfig?: TargetConfig}
) {
  const encrypted = {...config}
  for (const field of providers[provider].secretFields) {
    const value = config[field]
    encrypted[field] = isFilled(value)
      ? await symmetricEncrypt({key: ENV.AUTH.SECRET, data: value})
      : storedConfig?.[field]
  }
  return encrypted
}

export async function decryptConfigSecrets(provider: PublishProvider, storedConfig: TargetConfig) {
  const decrypted = {...storedConfig}
  for (const field of providers[provider].secretFields) {
    const value = storedConfig[field]
    if (isFilled(value)) decrypted[field] = await symmetricDecrypt({key: ENV.AUTH.SECRET, data: value})
  }
  return decrypted
}

/** The config as it may be shown to users: secret fields are removed, not just masked. */
export function withoutSecrets(provider: PublishProvider, config: TargetConfig) {
  const secretFields = new Set(providers[provider].secretFields)
  return Object.fromEntries(Object.entries(config).filter(([field]) => !secretFields.has(field)))
}

function isFilled(value: unknown): value is string {
  return typeof value === 'string' && value !== ''
}
