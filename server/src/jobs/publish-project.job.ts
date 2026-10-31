import {defineWorkflow} from 'openworkflow'
import * as z from 'zod'

import {ow} from '../lib/openworkflow.js'
// Imported by file, not through the vertical's index: the vertical enqueues this job, so the index would be circular.
import {listEnabledTargetIds, publishProjectToTarget} from '../verticals/publishing/publish-to-target.js'

/** A project is published at most once per window, however many changes it gets. */
const PUBLISH_DEBOUNCE_MS = 30_000

const publishProject = defineWorkflow(
  {
    name: 'publish-project',
    schema: z.object({projectId: z.uuid()}),
    retryPolicy: {initialInterval: '10s', backoffCoefficient: 2, maximumInterval: '5m', maximumAttempts: 5},
  },
  async ({input, step}) => {
    const targetIds = await step.run({name: 'list-targets'}, () => listEnabledTargetIds(input.projectId))

    // One step per target, so a retry after a failing target doesn't publish the others again.
    for (const targetId of targetIds) {
      await step.run({name: `publish-${targetId}`}, () => publishProjectToTarget(targetId))
    }
  }
)

/**
 * Schedules a publish at the end of the current window. Every request in the same window shares the
 * run (by idempotency key), and the run reads translations when it starts, so it includes them all.
 */
export async function requestProjectPublish(projectId: string) {
  const targetIds = await listEnabledTargetIds(projectId)
  if (targetIds.length === 0) return

  const window = Math.floor(Date.now() / PUBLISH_DEBOUNCE_MS)
  await ow.runWorkflow(
    publishProject.spec,
    {projectId},
    {idempotencyKey: `${projectId}:${window}`, availableAt: new Date((window + 1) * PUBLISH_DEBOUNCE_MS)}
  )
}

/** Skips the debounce, e.g. for the "Publish now" button. */
export async function publishProjectNow(projectId: string) {
  await ow.runWorkflow(publishProject.spec, {projectId})
}

export default function () {
  ow.implementWorkflow(publishProject.spec, publishProject.fn)
}
