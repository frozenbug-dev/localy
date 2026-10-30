import {ChaosStorageAdapterDecorator, type TriggeredErrors} from '@flystorage/chaos'
import {FileStorage} from '@flystorage/file-storage'

import {createAdapter} from '../../src/lib/storage'

export async function createChaosStorage(strategy: TriggeredErrors): Promise<FileStorage> {
  const adapter = await createAdapter()
  return new FileStorage(new ChaosStorageAdapterDecorator(adapter, strategy))
}
