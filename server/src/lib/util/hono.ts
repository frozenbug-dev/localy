import {OpenAPIHono} from '@hono/zod-openapi'
import type {ContentfulStatusCode} from 'hono/utils/http-status'

import {errors} from '../errors/catalog'

export function createHono<E extends Record<string, unknown> = Record<string, unknown>>() {
  return new OpenAPIHono<E>({
    defaultHook(result, c) {
      if (result.success === false) {
        const error = errors.VALIDATION_ERROR({internal: {issues: result.error.issues}})

        return c.json(
          {
            message: error.message,
            code: error.code,
            why: error.why,
            fix: error.fix,
            link: error.link,
            details: error.internal,
          },
          error.status as ContentfulStatusCode
        )
      }
    },
  })
}
