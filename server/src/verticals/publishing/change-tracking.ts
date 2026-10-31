import {AsyncLocalStorage} from 'node:async_hooks'

import {requestProjectPublish} from '../../jobs/publish-project.job'

const changedProjects = new AsyncLocalStorage<Set<string>>()

/**
 * Runs `callback` (e.g. a batch of Zero mutations) and requests a publish for every project it
 * marked as changed. Requests are sent after the callback, so the runs see committed data.
 */
export async function collectProjectChanges<T>(callback: () => Promise<T>) {
  const projectIds = new Set<string>()
  const result = await changedProjects.run(projectIds, callback)
  await Promise.all([...projectIds].map(projectId => requestProjectPublish(projectId)))
  return result
}

/** Marks a project's translations as changed; does nothing outside `collectProjectChanges`. */
export function markProjectChanged(projectId: string) {
  changedProjects.getStore()?.add(projectId)
}
