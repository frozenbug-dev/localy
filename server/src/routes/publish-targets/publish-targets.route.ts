import {$, createRoute, z} from '@hono/zod-openapi'

import {errors} from '../../lib/errors/catalog'
import {withAuthentication} from '../../lib/middlewares/auth.middleware'
import {Tag} from '../../lib/openapi'
import {createHono} from '../../lib/util/hono'
import {toSchema} from '../../lib/util/zod'
import {Publishing} from '../../verticals/publishing'

// Targets are listed, toggled and deleted through Zero. Saving goes through these routes so secrets
// are encrypted on the server and never reach the Zero client store.

const ProjectParams = z.object({projectId: z.uuid()})
const TargetParams = ProjectParams.extend({targetId: z.uuid()})
const CreatedTarget = z.object({id: z.uuid()})

export const publishTargets = $(createHono().use(withAuthentication()))
  .openapi(
    createRoute({
      method: 'post',
      path: '/{projectId}/publish-targets',
      summary: 'Create publish target',
      description: 'Checks that the storage is writable, saves the target and schedules a first publish.',
      operationId: 'createPublishTarget',
      tags: [Tag.Publishing.name],
      request: {
        params: ProjectParams,
        body: {content: {'application/json': {schema: Publishing.CreatePublishTargetInput}}},
      },
      responses: {
        200: {description: 'Target created', content: {'application/json': {schema: CreatedTarget}}},
      },
    }),
    async c => {
      const auth = c.get('auth')
      if (auth.role !== 'user') throw errors.FORBIDDEN()
      const {projectId} = c.req.valid('param')

      const result = await Publishing.createPublishTarget(auth, {projectId, target: c.req.valid('json')})
      return c.json(toSchema(CreatedTarget, result))
    }
  )
  .openapi(
    createRoute({
      method: 'get',
      path: '/{projectId}/publish-targets/{targetId}',
      summary: 'Get publish target',
      description: 'Returns the target with its config. Secret fields are left out.',
      operationId: 'getPublishTarget',
      tags: [Tag.Publishing.name],
      request: {params: TargetParams},
      responses: {
        200: {description: 'The target', content: {'application/json': {schema: Publishing.PublishTargetDetails}}},
      },
    }),
    async c => {
      const auth = c.get('auth')
      if (auth.role !== 'user') throw errors.FORBIDDEN()

      const target = await Publishing.getPublishTarget(auth, c.req.valid('param'))
      return c.json(toSchema(Publishing.PublishTargetDetails, target))
    }
  )
  .openapi(
    createRoute({
      method: 'put',
      path: '/{projectId}/publish-targets/{targetId}',
      summary: 'Update publish target',
      description: 'Secret fields that are left out keep their stored values. Republishes every file.',
      operationId: 'updatePublishTarget',
      tags: [Tag.Publishing.name],
      request: {
        params: TargetParams,
        body: {content: {'application/json': {schema: Publishing.UpdatePublishTargetInput}}},
      },
      responses: {
        204: {description: 'Target updated'},
      },
    }),
    async c => {
      const auth = c.get('auth')
      if (auth.role !== 'user') throw errors.FORBIDDEN()

      await Publishing.updatePublishTarget(auth, {...c.req.valid('param'), target: c.req.valid('json')})
      return c.body(null, 204)
    }
  )
  .openapi(
    createRoute({
      method: 'post',
      path: '/{projectId}/publish',
      summary: 'Publish project',
      description: 'Publishes the translations to every enabled target right away, without waiting for the debounce.',
      operationId: 'publishProject',
      tags: [Tag.Publishing.name],
      request: {params: ProjectParams},
      responses: {
        204: {description: 'Publish scheduled'},
      },
    }),
    async c => {
      const auth = c.get('auth')
      if (auth.role !== 'user') throw errors.FORBIDDEN()
      const {projectId} = c.req.valid('param')

      await Publishing.publishProject(auth, projectId)
      return c.body(null, 204)
    }
  )
