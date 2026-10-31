# Background Jobs

## Technology Stack

Background jobs are built with:

- **[OpenWorkflow](https://openworkflow.dev/)** — durable workflow engine with resumable execution (crash recovery, retries, recurring schedules)
- **PostgreSQL** — stores workflow state, runs, and step results

OpenWorkflow is chosen over simpler task queues because its steps are **durable checkpoints**: if a server crashes mid-job, the workflow resumes from the last completed step instead of restarting. It also supports durable sleep, signals between workflows, and built-in retries.

## File Convention

Workflow files (including recurring/cron jobs) live under `server/src/jobs/` and use the `.job.ts` extension:

```
server/src/jobs/
└── publish-project.job.ts
```

Each file uses a two-export pattern:

- **Default export**: a function that registers the workflow with the worker via `ow.implementWorkflow()`. Workers glob-load all `*.job.*` files and call their default exports at startup.
- **Named exports**: functions that enqueue a workflow run via `ow.runWorkflow()`. Name these after the task they perform (e.g. `sendWelcomeEmail`, `processOrder`).

## Defining a Workflow

Use `defineWorkflow` from `openworkflow`. It takes a spec (name, optional schema and retry policy) and an async function:

```ts
// server/src/jobs/send-welcome-email.job.ts
import {defineWorkflow} from 'openworkflow'
import * as z from 'zod'

import {ow} from '../lib/openworkflow.js'

const welcomeEmail = defineWorkflow(
  {
    name: 'send-welcome-email',
    schema: z.object({userId: z.uuid()}),
  },
  async ({input, step}) => {
    await step.run({name: 'send-email'}, async () => {
      // ...
    })
  }
)

export default function () {
  ow.implementWorkflow(welcomeEmail.spec, welcomeEmail.fn)
}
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
// server/src/jobs/send-welcome-email.job.ts

// Named export — call this from API routes or other workflow files
export async function sendWelcomeEmail(userId: string): Promise<void> {
  await ow.runWorkflow(welcomeEmail.spec, {userId})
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

### Debounced Runs

To collapse a burst of triggers into one run, combine an `idempotencyKey` for the current time window with `availableAt` at the end of that window. Every request in the window returns the same run, and the run reads its data when it starts, so it covers all of them. `server/src/jobs/publish-project.job.ts` publishes translations this way:

```ts
const PUBLISH_DEBOUNCE_MS = 30_000

export async function requestProjectPublish(projectId: string) {
  const window = Math.floor(Date.now() / PUBLISH_DEBOUNCE_MS)
  await ow.runWorkflow(
    publishProject.spec,
    {projectId},
    {idempotencyKey: `${projectId}:${window}`, availableAt: new Date((window + 1) * PUBLISH_DEBOUNCE_MS)}
  )
}
```

Idempotency keys are remembered for 24 hours. Window keys never repeat, so that limit doesn't matter here.

When the trigger is a Zero mutation, enqueue after the transaction commits. Otherwise the run can start before the change is visible. For publishing, the server mutator overrides in `verticals/zero/server-mutators.ts` call `markProjectChanged`, and the Zero mutate route wraps `handleMutateRequest` in `collectProjectChanges`, which enqueues once the mutations are done.

## Recurring Schedules (Cron)

There is no separate cron process. Recurring jobs are regular workflows with a `schedules` array in their spec. When the worker starts, it saves every declared schedule to the database and then creates runs at the scheduled times. Schedules survive restarts, and the worker's retry policies apply to scheduled runs.

```ts
// server/src/jobs/daily-report.job.ts
const dailyReport = defineWorkflow(
  {
    name: 'daily-report',
    schema: z.object({}),
    schedules: [{cron: '0 8 * * *', timezone: 'Europe/Bucharest', input: {}}],
  },
  async ({step}) => {
    await step.run({name: 'send-report'}, async () => {
      // ...
    })
  }
)

export default function () {
  ow.implementWorkflow(dailyReport.spec, dailyReport.fn)
}
```

| Option     | Description                                                                          |
| ---------- | ------------------------------------------------------------------------------------ |
| `id`       | Schedule ID. Defaults to the workflow name. Required when declaring more than one.   |
| `cron`     | Cron expression: five fields, or six with seconds first. No `H` or `@daily` aliases. |
| `timezone` | IANA time zone. Defaults to `UTC`.                                                   |
| `input`    | Input for each run. Required when the workflow has a schema (pass `{}` for empty).   |

Common expressions:

| Expression    | Schedule              |
| ------------- | --------------------- |
| `0 * * * *`   | Every hour            |
| `0 0 * * *`   | Every day at midnight |
| `0 9 * * 1-5` | Weekdays at 9 AM      |
| `*/5 * * * *` | Every 5 minutes       |

Things to keep in mind:

- After downtime, each overdue schedule creates **one** run, not one per missed occurrence.
- Scheduled runs are independent, so a new run can start while the previous one is still running.
- **Removing a schedule from code does not delete it.** Remove the declaration, then delete it with `ow.schedules.delete('<id>')`. Otherwise it keeps creating runs (and fails if the workflow is gone).
- Schedules can also be managed at runtime with `ow.scheduleWorkflow(spec, input, {id, cron, timezone})` and `ow.schedules.get/list/pause/resume/delete`. See the [schedules docs](https://openworkflow.dev/docs/schedules.md).

## Worker Setup

The worker is a long-running process that picks up workflow runs and executes them. It is started in `server/src/worker.ts`, which loads every `jobs/*.job.*` file and registers it **before** creating the worker (the worker copies registered workflows when it is constructed).

The OpenWorkflow client is set up once in `server/src/lib/openworkflow.ts`.

## Dashboard

The dashboard is a web UI at `http://localhost:3500` that shows running, completed, and failed workflow runs along with their step details and results.

```bash
pnpm workers:dashboard
```
