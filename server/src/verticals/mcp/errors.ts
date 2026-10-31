import {InputValidationError} from '@rocicorp/zero'
import {parseError} from 'evlog'
import * as z from 'zod'

import {ZeroError} from '../../zero/util/errors'

/** An error whose message is written for the agent: what went wrong and what to do instead. */
export class McpToolError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'McpToolError'
  }
}

/** "a, b, c" (or "none") for "available: …" hints in error messages. */
export function listForHint(values: readonly string[]) {
  return values.length ? values.join(', ') : 'none'
}

/** Errors the agent can act on (unknown names, permissions, validation); null for unexpected failures. */
export function agentFacingMessage(error: unknown) {
  if (error instanceof McpToolError || error instanceof ZeroError) return error.message
  if (error instanceof z.ZodError) return `Invalid input: ${z.prettifyError(error)}`
  // A Zero mutator rejected its arguments (e.g. a key name with spaces); its issues say why.
  if (error instanceof InputValidationError) {
    const issues = error.result.issues?.map(issue => issue.message) ?? [error.message]
    return `Invalid input: ${issues.join(' ')}`
  }
  const parsed = parseError(error)
  return parsed.status && parsed.status < 500 ? parsed.message : null
}
