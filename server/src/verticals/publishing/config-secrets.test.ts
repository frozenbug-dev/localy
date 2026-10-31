import {describe, expect, test} from 'vitest'

import {decryptConfigSecrets, encryptConfigSecrets, withoutSecrets} from './config-secrets'

const config = {bucket: 'translations', region: 'auto', accessKeyId: 'key', secretAccessKey: 'secret'}

describe('config secrets', () => {
  test('encrypts only the secret fields and decrypts them back', async () => {
    const encrypted = await encryptConfigSecrets('s3', {config})

    expect(encrypted.bucket).toBe('translations')
    expect(encrypted.accessKeyId).toBe('key')
    expect(encrypted.secretAccessKey).not.toBe('secret')
    expect(await decryptConfigSecrets('s3', encrypted)).toEqual(config)
  })

  test('keeps the stored secret when the new config leaves it blank', async () => {
    const stored = await encryptConfigSecrets('s3', {config})
    const updated = await encryptConfigSecrets('s3', {
      config: {...config, bucket: 'other', secretAccessKey: ''},
      storedConfig: stored,
    })

    expect(updated.secretAccessKey).toBe(stored.secretAccessKey)
    expect(await decryptConfigSecrets('s3', updated)).toEqual({...config, bucket: 'other'})
  })

  test('removes secret fields for display', () => {
    expect(withoutSecrets('s3', config)).toEqual({bucket: 'translations', region: 'auto', accessKeyId: 'key'})
  })
})
