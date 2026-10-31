import type {StorageAdapter} from '@flystorage/file-storage'
import * as z from 'zod'

import type {PublishProvider} from '../../db/tables/publish-presets'
import {createS3Adapter} from '../../lib/storage'

const s3SecretFields = {secretAccessKey: true} as const

export const S3TargetConfig = z.object({
  endpoint: z.url().optional(),
  region: z.string().trim().min(1),
  bucket: z.string().trim().min(1),
  /** Prefix for every published file, e.g. `i18n/web`. */
  basePath: z.string().trim().default(''),
  forcePathStyle: z.boolean().default(false),
  accessKeyId: z.string().trim().min(1),
  secretAccessKey: z.string().min(1),
})
/** On update a blank secret keeps the stored one. */
export const S3TargetConfigUpdate = S3TargetConfig.partial(s3SecretFields)
export const S3TargetConfigPublic = S3TargetConfig.omit(s3SecretFields)

/**
 * Everything a storage provider needs: which config fields are encrypted at rest and how to
 * connect to it. Adding a provider means adding an entry here (and its config schemas above).
 */
export const providers = {
  s3: {
    secretFields: Object.keys(s3SecretFields),
    async createAdapter(config: Record<string, unknown>) {
      const s3 = S3TargetConfig.parse(config)
      return createS3Adapter({...s3, prefix: s3.basePath})
    },
  },
} satisfies Record<PublishProvider, ProviderDefinition>

interface ProviderDefinition {
  secretFields: string[]
  createAdapter: (decryptedConfig: Record<string, unknown>) => Promise<StorageAdapter>
}
