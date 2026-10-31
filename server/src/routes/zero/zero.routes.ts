import type {OpenAPIHono} from '@hono/zod-openapi'
import {mustGetMutator, mustGetQuery} from '@rocicorp/zero'
import {handleMutateRequest, handleQueryRequest} from '@rocicorp/zero/server'
import {DrizzleQueryError} from 'drizzle-orm'

import {errors} from '../../lib/errors/catalog'
import {withAuthentication} from '../../lib/middlewares/auth.middleware'
import {createHono} from '../../lib/util/hono'
import {Publishing} from '../../verticals/publishing'
import {Zero} from '../../verticals/zero'
import {queries} from '../../zero/queries'
import {schema} from '../../zero/schema'

export const zeroRouter = createHono()
  .use(withAuthentication())
  .post('/get-queries', async c => {
    const auth = c.get('auth')

    const result = await handleQueryRequest({
      handler: (name, args) => {
        const query = mustGetQuery(queries, name)
        return query.fn({args, ctx: auth})
      },
      schema,
      request: c.req.raw,
      userID: auth.user.id,
    })
    return c.json(result)
  })
  .post('/mutate', async c => {
    const auth = c.get('auth')

    // Projects whose translations changed are republished once the mutations are committed.
    const result = await Publishing.collectProjectChanges(() =>
      handleMutateRequest({
        dbProvider: Zero.zeroDatabase,
        handler: async transact => {
          // eslint-disable-next-line max-params -- Zero transact callback requires (tx, name, args)
          return await transact(async (tx, name, args) => {
            const mutator = mustGetMutator(Zero.serverMutators, name)
            await Zero.provideZeroTransaction(tx, async () => {
              try {
                const mutatorRes = await mutator.fn({tx, ctx: auth, args})
                return mutatorRes
              } catch (error) {
                if (error instanceof DrizzleQueryError) {
                  const isRaisedByTrigger = error.cause && 'code' in error.cause && error.cause.code === '23514'

                  const message = error.cause instanceof Error ? error.cause.message : 'Database constraint violation'
                  const internal = {
                    name: error.name,
                    message: error.message,
                    query: error.query,
                    params: error.params,
                  }

                  if (isRaisedByTrigger) {
                    throw errors.FORBIDDEN({
                      message,
                      internal,
                      status: 403,
                    })
                  } else {
                    throw errors.INTERNAL_ERROR({
                      message,
                      internal,
                      status: 500,
                    })
                  }
                }

                throw error
              }
            })
          })
        },
        request: c.req.raw,
        userID: auth.user.id,
      })
    )

    return c.json(result)
  }) as OpenAPIHono
