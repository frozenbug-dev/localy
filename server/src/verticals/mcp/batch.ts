import {agentFacingMessage} from './errors'

/**
 * Runs `run` for each item on its own, so one failing item (e.g. a language the translator isn't
 * assigned) doesn't undo the rest. The result says which items failed and why, so the agent can
 * retry only those. Unexpected errors still fail the whole call.
 */
export async function forEachItem<Item, Label extends Record<string, unknown>>(
  items: readonly Item[],
  {label, run}: {label: (item: Item) => Label; run: (item: Item) => Promise<void>}
) {
  const results: (Label & ({ok: true} | {ok: false; error: string}))[] = []

  for (const item of items) {
    try {
      await run(item)
      results.push({...label(item), ok: true})
    } catch (error) {
      const message = agentFacingMessage(error)
      if (!message) throw error
      results.push({...label(item), ok: false, error: message})
    }
  }

  const failed = results.filter(result => !result.ok).length
  return {succeeded: results.length - failed, failed, results}
}
