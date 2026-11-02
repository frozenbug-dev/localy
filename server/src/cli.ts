#!/usr/bin/env node

import {defineCommand, runMain} from 'citty'

import {runMigrations} from './db/client'

const serve = defineCommand({
  meta: {name: 'serve', description: 'Serve the main HTTP API.'},
  async run() {
    await runMigrations()
    await import('./server')
  },
})

const worker = defineCommand({
  meta: {name: 'worker', description: 'Start the background worker.'},
  async run() {
    const {startWorkers} = await import('./worker')
    await startWorkers()
  },
})

await runMain(
  defineCommand({
    meta: {name: 'localy', description: 'Localy server CLI.'},
    subCommands: {serve, worker},
  })
)
