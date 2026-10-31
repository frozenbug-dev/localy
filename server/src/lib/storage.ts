import {FileStorage} from '@flystorage/file-storage'

import {ENV} from '../env'

export const storage = new FileStorage(await createAdapter())

export async function createAdapter() {
  if (ENV.STORAGE.PROVIDER === 's3') {
    return createS3Adapter({
      accessKeyId: (ENV.STORAGE.S3_ACCESS_KEY_ID || ENV.STORAGE.AWS_ACCESS_KEY_ID)!,
      secretAccessKey: (ENV.STORAGE.S3_SECRET_ACCESS_KEY || ENV.STORAGE.AWS_SECRET_ACCESS_KEY)!,
      region: ENV.STORAGE.S3_REGION!,
      endpoint: ENV.STORAGE.S3_ENDPOINT,
      forcePathStyle: ENV.STORAGE.S3_FORCE_PATH_STYLE,
      bucket: ENV.STORAGE.S3_BUCKET!,
      prefix: ENV.STORAGE.S3_BASE_PATH,
    })
  }

  const {LocalStorageAdapter} = await import('@flystorage/local-fs')
  return new LocalStorageAdapter(ENV.STORAGE.BASE_PATH)
}

export interface S3AdapterOptions {
  accessKeyId: string
  secretAccessKey: string
  region: string
  endpoint?: string
  forcePathStyle: boolean
  bucket: string
  prefix?: string
}

/** Shared by the app storage and user-configured storages (e.g. translation publish targets). */
export async function createS3Adapter(options: S3AdapterOptions) {
  const {AwsS3StorageAdapter} = await import('@flystorage/aws-s3')
  const {S3Client} = await import('@aws-sdk/client-s3')

  const client = new S3Client({
    credentials: {accessKeyId: options.accessKeyId, secretAccessKey: options.secretAccessKey},
    region: options.region,
    endpoint: options.endpoint,
    forcePathStyle: options.forcePathStyle,
  })

  return new AwsS3StorageAdapter(client, {bucket: options.bucket, prefix: options.prefix})
}
