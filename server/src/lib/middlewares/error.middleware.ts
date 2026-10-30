import {parseError, type EvlogError} from 'evlog'
import type {ErrorHandler} from 'hono'
import type {ContentfulStatusCode} from 'hono/utils/http-status'

import {useWideLog} from '../logger'

export function withErrorHandler(): ErrorHandler {
  return (error, c) => {
    useWideLog().error(error)

    const parsed = parseError(error)
    const status = (parsed.status || 500) as ContentfulStatusCode

    return c.json(
      {
        message: parsed.message,
        code: parsed.code,
        why: parsed.why,
        fix: parsed.fix,
        link: parsed.link,
        details: (error as EvlogError).internal,
      },
      status
    )
  }
}
