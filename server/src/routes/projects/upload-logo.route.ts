import {$, createRoute, z} from '@hono/zod-openapi'
import prettyBytes from 'pretty-bytes'

import {errors} from '../../lib/errors/catalog'
import {withAuthentication} from '../../lib/middlewares/auth.middleware'
import {Tag} from '../../lib/openapi'
import {MAX_IMAGE_SIZE} from '../../lib/stored-image'
import {createHono} from '../../lib/util/hono'
import {toSchema} from '../../lib/util/zod'
import {Projects} from '../../verticals/projects'

const UploadProjectLogoResponse = z.object({
  logo: z.string(),
})

export const uploadProjectLogo = $(createHono().use(withAuthentication())).openapi(
  createRoute({
    method: 'post',
    path: '/{projectId}/logo',
    summary: 'Upload project logo',
    operationId: 'uploadProjectLogo',
    tags: [Tag.Projects.name],
    request: {
      params: z.object({projectId: z.uuid()}),
      body: {
        content: {
          'multipart/form-data': {
            schema: z.object({
              file: z.any().openapi({
                type: 'string',
                format: 'binary',
                description: `Logo image file (max ${prettyBytes(MAX_IMAGE_SIZE)})`,
              }),
            }),
          },
        },
        description: 'Multipart form with image file',
      },
    },
    responses: {
      200: {
        description: 'Logo uploaded; the project row syncs to clients through Zero',
        content: {'application/json': {schema: UploadProjectLogoResponse}},
      },
    },
  }),
  async c => {
    const auth = c.get('auth')
    if (auth.role !== 'user') throw errors.FORBIDDEN()
    const {projectId} = c.req.valid('param')

    const file = (await c.req.formData()).get('file')
    if (!file || !(file instanceof File)) throw errors.UPLOAD_ERROR()

    const result = await Projects.uploadLogo(auth, {projectId, file})
    return c.json(toSchema(UploadProjectLogoResponse, result))
  }
)
