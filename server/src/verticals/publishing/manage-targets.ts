import {and, eq} from 'drizzle-orm'
import * as z from 'zod'

import {db} from '../../db/client'
import {publishTarget} from '../../db/schema'
import {publishPathPresets, type PublishProvider} from '../../db/tables/publish-presets'
import {publishProjectNow, requestProjectPublish} from '../../jobs/publish-project.job'
import {errors} from '../../lib/errors/catalog'
import type {UserAuthContext} from '../../zero/schema'
import {requireProjectRole} from '../zero/require-project-role'
import {decryptConfigSecrets, encryptConfigSecrets, withoutSecrets} from './config-secrets'
import {S3TargetConfig, S3TargetConfigPublic, S3TargetConfigUpdate} from './providers'
import {createProviderStorage} from './publish-to-target'

const TargetFields = z.object({
  name: z.string().trim().min(1).max(120),
  pathPreset: z.enum(publishPathPresets),
})

// Discriminated by provider, so each future provider brings its own config shape.
export const CreatePublishTargetInput = z.discriminatedUnion('provider', [
  TargetFields.extend({provider: z.literal('s3'), config: S3TargetConfig}),
])
export const UpdatePublishTargetInput = z.discriminatedUnion('provider', [
  TargetFields.extend({provider: z.literal('s3'), config: S3TargetConfigUpdate}),
])
export const PublishTargetDetails = z.discriminatedUnion('provider', [
  TargetFields.extend({id: z.uuid(), enabled: z.boolean(), provider: z.literal('s3'), config: S3TargetConfigPublic}),
])

type CreatePublishTargetInput = z.infer<typeof CreatePublishTargetInput>
type UpdatePublishTargetInput = z.infer<typeof UpdatePublishTargetInput>

interface TargetReference {
  projectId: string
  targetId: string
}

export async function createPublishTarget(
  ctx: UserAuthContext,
  {projectId, target: input}: {projectId: string; target: CreatePublishTargetInput}
) {
  await requireProjectRole(ctx, {projectId, required: 'maintainer'})
  await assertTargetWritable(input.provider, input.config)

  const [target] = await db
    .insert(publishTarget)
    .values({
      organizationId: ctx.organization.id,
      projectId,
      name: input.name,
      provider: input.provider,
      pathPreset: input.pathPreset,
      config: await encryptConfigSecrets(input.provider, {config: input.config}),
    })
    .returning({id: publishTarget.id})

  await requestProjectPublish(projectId)
  return {id: target!.id}
}

/** The target with its config, minus secrets; used to fill the edit dialog. */
export async function getPublishTarget(ctx: UserAuthContext, {projectId, targetId}: TargetReference) {
  await requireProjectRole(ctx, {projectId, required: 'maintainer'})
  const target = await findTarget({projectId, targetId})

  return {
    id: target.id,
    name: target.name,
    provider: target.provider,
    pathPreset: target.pathPreset,
    enabled: target.enabled,
    config: withoutSecrets(target.provider, target.config),
  }
}

export async function updatePublishTarget(
  ctx: UserAuthContext,
  {projectId, targetId, target: input}: TargetReference & {target: UpdatePublishTargetInput}
) {
  await requireProjectRole(ctx, {projectId, required: 'maintainer'})
  const target = await findTarget({projectId, targetId})

  const config = await encryptConfigSecrets(input.provider, {config: input.config, storedConfig: target.config})
  await assertTargetWritable(input.provider, await decryptConfigSecrets(input.provider, config))

  await db
    .update(publishTarget)
    .set({
      name: input.name,
      provider: input.provider,
      pathPreset: input.pathPreset,
      config,
      // The bucket or paths may have changed, so nothing there can be assumed up to date.
      publishedFiles: {},
    })
    .where(eq(publishTarget.id, targetId))

  await requestProjectPublish(projectId)
}

export async function publishProject(ctx: UserAuthContext, projectId: string) {
  await requireProjectRole(ctx, {projectId, required: 'maintainer'})
  await publishProjectNow(projectId)
}

async function findTarget({projectId, targetId}: TargetReference) {
  const [target] = await db
    .select()
    .from(publishTarget)
    .where(and(eq(publishTarget.id, targetId), eq(publishTarget.projectId, projectId)))
  if (!target) throw errors.NOT_FOUND({resource: 'publish target'})
  return target
}

const CONNECTION_CHECK_FILE = '.localy-check'

/** Writes and removes a small file, so wrong credentials or bucket settings fail when saving, not when publishing. */
async function assertTargetWritable(provider: PublishProvider, decryptedConfig: Record<string, unknown>) {
  try {
    const storage = await createProviderStorage(provider, decryptedConfig)
    await storage.write(CONNECTION_CHECK_FILE, 'ok')
    await storage.deleteFile(CONNECTION_CHECK_FILE)
  } catch (error) {
    throw errors.PUBLISH_TARGET_UNREACHABLE({reason: error instanceof Error ? error.message : String(error)})
  }
}
