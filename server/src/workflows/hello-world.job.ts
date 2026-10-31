import {defineWorkflow} from 'openworkflow'
import * as z from 'zod'

import {log} from '../lib/logger.js'
import {ow} from '../lib/openworkflow.js'

const helloWorld = defineWorkflow(
  {
    name: 'hello-world',
    schema: z.object({}),
  },
  async ({step}) => {
    await step.run({name: 'first-step'}, async () => {
      log.info('jobs', `test feed`)
    })
  }
)

export async function runHelloWorld(): Promise<void> {
  await ow.runWorkflow(helloWorld.spec, {}, {})
}

export default function () {
  ow.implementWorkflow(helloWorld.spec, helloWorld.fn)
}
