# Background Jobs

## Technology Stack

Background jobs are built with:

- **[OpenWorkflow](https://openworkflow.dev/)** — durable workflow engine with resumable execution (crash recovery, retries, scheduling)
- **PostgreSQL** — stores workflow state, runs, and step results

OpenWorkflow is chosen over simpler task queues because its steps are **durable checkpoints**: if a server crashes mid-job, the workflow resumes from the last completed step instead of restarting. It also supports durable sleep, signals between workflows, and built-in retries.

## File Convention

Workflow files live under `server/src/workflows/` and use the `.job.ts` extension:

```
server/src/workflows/
└── hello-world.job.ts
```

Each file uses a two-export pattern:

- **Default export**: a function that registers the workflow with the worker via `ow.implementWorkflow()`. Workers glob-load all `*.job.*` files and call their default exports at startup.
- **Named exports**: functions that enqueue a workflow run via `ow.runWorkflow()`. Name these after the task they perform (e.g. `sendWelcomeEmail`, `processOrder`).

## Defining a Workflow

Use `defineWorkflow` from `openworkflow`. It takes a spec (name, optional schema and retry policy) and an async function:

```ts
// server/src/workflows/hello-world.job.ts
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
```

### Steps

Every side effect (API calls, DB writes, random numbers, current time) must be wrapped in a step:

```ts
defineWorkflow({name: 'process-order'}, async ({input, step}) => {
  // Wrap DB calls in steps — their results are saved and replayed on crash recovery
  const order = await step.run({name: 'fetch-order'}, async () => {
    return db.query.orders.findFirst({where: eq(orders.id, input.orderId)})
  })

  await step.run({name: 'send-email'}, async () => {
    await emailService.send({to: order.email, subject: 'Confirmed'})
  })

  // Durable sleep — the worker releases this run and picks it back up after the delay
  await step.sleep('5m')

  await step.run({name: 'finalize'}, async () => {
    await db.update(orders).set({status: 'completed'}).where(eq(orders.id, input.orderId))
  })
})
```

Available step operations:

| Method                                   | Description                                                  |
| ---------------------------------------- | ------------------------------------------------------------ |
| `step.run({name}, fn)`                   | Execute work durably — result is saved, not re-run on replay |
| `step.sleep(duration)`                   | Pause the workflow without blocking a worker                 |
| `step.waitForSignal({signal, timeout?})` | Wait for an external signal (e.g. webhook, approval)         |
| `step.sendSignal({signal, data})`        | Send a signal to another workflow                            |

### Determinism

The workflow function is replayed on crash recovery. Completed steps return their saved results instantly. For this to work, the workflow code must be **deterministic** — wrap anything non-deterministic in a step:

```ts
// Wrong — different value on replay
const id = crypto.randomUUID()

// Correct — saved as a step result
const id = await step.run({name: 'generate-id'}, () => crypto.randomUUID())
```

### Schema Validation

Validate inputs with Zod (or any Standard Schema compatible validator):

```ts
import {z} from 'zod'

export const processOrder = defineWorkflow(
  {
    name: 'process-order',
    schema: z.object({
      orderId: z.string().uuid(),
      notifyCustomer: z.boolean().default(true),
    }),
  },
  async ({input, step}) => {
    // input is typed and validated
  }
)
```

### Retries

Configure automatic retry behavior per workflow:

```ts
defineWorkflow(
  {
    name: 'process-order',
    retryPolicy: {
      initialInterval: '1s',
      backoffCoefficient: 2,
      maximumInterval: '30s',
      maximumAttempts: 5,
    },
  },
  async ({input, step}) => {
    // ...
  }
)
```

## Running Workflows

Call `ow.runWorkflow()` from the named export. The function name should describe the task:

```ts
// server/src/workflows/hello-world.job.ts

// Named export — call this from cron jobs, API routes, or other workflow files
export async function runHelloWorld() {
  return ow.runWorkflow(helloWorld.spec, {}, {})
}
```

`ow.runWorkflow()` returns a handle immediately. To wait for the result:

```ts
const handle = await ow.runWorkflow(sendEmail.spec, {userId: 'user_123'})
const result = await handle.result()
```

To schedule a run for later, pass `availableAt`:

```ts
const handle = await ow.runWorkflow(
  sendEmail.spec,
  {userId: 'user_123'},
  {availableAt: '1h'} // or a Date, or milliseconds
)
```

## Worker Setup

The worker is a long-running process that picks up workflow runs and executes them. It is started in `server/src/worker.ts`.

The OpenWorkflow client is set up once in `server/src/lib/openworkflow.ts`.

## Dashboard

The dashboard is a web UI at `http://localhost:3500` that shows running, completed, and failed workflow runs along with their step details and results.

```bash
pnpm workers:dashboard
```
