import {FileStorage} from '@flystorage/file-storage'

import {ENV} from '../env'

export const storage = new FileStorage(await createAdapter())

export async function createAdapter() {
  if (ENV.STORAGE.PROVIDER === 's3') {
    const {AwsS3StorageAdapter} = await import('@flystorage/aws-s3')
    const {S3Client} = await import('@aws-sdk/client-s3')

    const client = new S3Client({
      credentials: {
        accessKeyId: (ENV.STORAGE.S3_ACCESS_KEY_ID || ENV.STORAGE.AWS_ACCESS_KEY_ID)!,
        secretAccessKey: (ENV.STORAGE.S3_SECRET_ACCESS_KEY || ENV.STORAGE.AWS_SECRET_ACCESS_KEY)!,
      },
      region: ENV.STORAGE.S3_REGION!,
      endpoint: ENV.STORAGE.S3_ENDPOINT!,
      forcePathStyle: ENV.STORAGE.S3_FORCE_PATH_STYLE,
    })

    return new AwsS3StorageAdapter(client, {
      bucket: ENV.STORAGE.S3_BUCKET!,
      prefix: ENV.STORAGE.S3_BASE_PATH,
    })
  }

  const {LocalStorageAdapter} = await import('@flystorage/local-fs')
  return new LocalStorageAdapter(ENV.STORAGE.BASE_PATH)
}
