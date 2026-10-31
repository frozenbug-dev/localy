import {createHash} from 'node:crypto'

import {FileStorage} from '@flystorage/file-storage'
import {and, eq} from 'drizzle-orm'

import {db} from '../../db/client'
import {publishTarget} from '../../db/schema'
import type {PublishProvider} from '../../db/tables/publish-presets'
import {buildProjectFiles} from './build-files'
import {decryptConfigSecrets} from './config-secrets'
import {providers} from './providers'

type PublishTarget = typeof publishTarget.$inferSelect

export async function listEnabledTargetIds(projectId: string) {
  const targets = await db
    .select({id: publishTarget.id})
    .from(publishTarget)
    .where(and(eq(publishTarget.projectId, projectId), eq(publishTarget.enabled, true)))
  return targets.map(target => target.id)
}

/**
 * Publishes the project's current translations to a target. Failures are saved on the target
 * (so maintainers see them in settings) and rethrown so the job retries.
 */
export async function publishProjectToTarget(targetId: string) {
  const [target] = await db.select().from(publishTarget).where(eq(publishTarget.id, targetId))
  if (!target?.enabled) return

  try {
    const files = await buildProjectFiles(target.projectId, {preset: target.pathPreset})
    const publishedFiles = await syncFiles(await createTargetStorage(target), {
      previousFiles: target.publishedFiles,
      files,
    })
    await db
      .update(publishTarget)
      .set({publishedFiles, lastPublishedAt: new Date(), lastPublishError: null})
      .where(eq(publishTarget.id, targetId))
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    await db.update(publishTarget).set({lastPublishError: message}).where(eq(publishTarget.id, targetId))
    throw error
  }
}

async function createTargetStorage(target: Pick<PublishTarget, 'provider' | 'config'>) {
  return createProviderStorage(target.provider, await decryptConfigSecrets(target.provider, target.config))
}

export async function createProviderStorage(provider: PublishProvider, decryptedConfig: Record<string, unknown>) {
  return new FileStorage(await providers[provider].createAdapter(decryptedConfig))
}

/** Writes only changed files and deletes files that are no longer generated; returns the new path → hash map. */
async function syncFiles(
  storage: FileStorage,
  {previousFiles, files}: {previousFiles: Record<string, string>; files: Map<string, string>}
) {
  const changes = planFileChanges(previousFiles, files)

  for (const path of changes.writes) {
    await storage.write(path, files.get(path)!, {mimeType: 'application/json'})
  }
  for (const path of changes.deletes) {
    await storage.deleteFile(path)
  }

  return changes.publishedFiles
}

export function planFileChanges(previousFiles: Record<string, string>, files: Map<string, string>) {
  const publishedFiles = Object.fromEntries([...files].map(([path, content]) => [path, hashContent(content)]))

  return {
    publishedFiles,
    writes: Object.keys(publishedFiles).filter(path => previousFiles[path] !== publishedFiles[path]),
    deletes: Object.keys(previousFiles).filter(path => !files.has(path)),
  }
}

function hashContent(content: string) {
  return createHash('sha256').update(content).digest('hex')
}
