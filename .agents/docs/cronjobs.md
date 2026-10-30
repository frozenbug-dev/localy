# Cron Jobs

## Technology Stack

Cron jobs are scheduled with:

- **[croner](https://croner.56k.guru/)** — trigger functions with cron expressions in JavaScript/TypeScript with zero dependencies

The `croner` package runs jobs in-process on a schedule you describe with standard cron syntax. For jobs that need durability (crash recovery, retries), prefer starting a workflow from the cron callback instead of doing the work inline.

## File Convention

Cron files live under `server/src/cron/` and use the `.cron.ts` extension:

```
server/src/cron/
└── hello-world.cron.ts
```

Each file exports a `Cron` instance as the default export. Workers glob-load these files at startup.

## Defining a Cron Job

Define a cron with the `Cron` constructor:

```ts
// server/src/cron/hello-world.cron.ts
import {Cron} from 'croner'

import {useWideLog, withWideLog} from '../lib/logger'

export default new Cron(
  '0 * * * *',
  {name: 'Sync'},
  withWideLog('cron:hello-world', async () => {
    const log = useWideLog()

    log.info('This is some info.')
  })
)
```

### Cron Expressions

The pattern uses standard cron syntax:

```
* * * * * *
│ │ │ │ │ │
│ │ │ │ │ └── day of week (0-7, 0 or 7 = Sunday)
│ │ │ │ └──── month (1-12)
│ │ │ └────── day of month (1-31)
│ │ └──────── hour (0-23)
│ └────────── minute (0-59)
└──────────── second (0-59) — optional
```

Common expressions:

| Expression      | Schedule              |
| --------------- | --------------------- |
| `'0 * * * *'`   | Every hour            |
| `'0 0 * * *'`   | Every day at midnight |
| `'0 9 * * 1-5'` | Weekdays at 9 AM      |
| `'*/5 * * * *'` | Every 5 minutes       |

## Starting Workflows from Cron

Cron jobs typically start workflows rather than doing heavy work inline:

```ts
// server/src/cron/daily-report.cron.ts
import {Cron} from 'croner'

import {useWideLog, withWideLog} from '../lib/logger'
import {runDailyReport} from '../workflows/daily-report.job'

export default new Cron(
  '0 8 * * *',
  {name: 'DailyReport'},
  withWideLog('cron:daily-report', async () => {
    const log = useWideLog()

    log.info('starting daily report workflow')
    await runDailyReport()
  })
)
```

This pattern keeps cron files thin — they only schedule, the actual work is durable and resumable via OpenWorkflow.
Also, use the `withWideLog` / `useWideLog` pattern for structured logging. `withWideLog` wraps the callback and sets up a log context with the given name.
Inside the callback, call `useWideLog()` to get the logger instance.
