import {$, createRoute, z} from '@hono/zod-openapi'
import prettyBytes from 'pretty-bytes'

import {errors} from '../../lib/errors/catalog'
import {withAuthentication} from '../../lib/middlewares/auth.middleware'
import {Tag} from '../../lib/openapi'
import {createHono} from '../../lib/util/hono'
import {toSchema} from '../../lib/util/zod'
import {Users} from '../../verticals/users'

const UploadProfilePictureResponse = z.object({
  image: z.string(),
})

export const uploadProfilePicture = $(createHono().use(withAuthentication())).openapi(
  createRoute({
    method: 'post',
    path: '/',
    summary: 'Upload profile picture',
    operationId: 'uploadProfilePicture',
    tags: [Tag.Users.name],
    request: {
      body: {
        content: {
          'multipart/form-data': {
            schema: z.object({
              file: z.any().openapi({
                type: 'string',
                format: 'binary',
                description: `Profile picture image file (max ${prettyBytes(Users.MAX_FILE_SIZE)})`,
              }),
            }),
          },
        },
        description: 'Multipart form with image file',
      },
    },
    responses: {
      200: {
        description: 'Profile picture uploaded successfully',
        content: {
          'application/json': {
            schema: UploadProfilePictureResponse,
          },
        },
      },
    },
  }),
  async c => {
    const auth = c.get('auth')

    const formData = await c.req.formData()
    const file = formData.get('file')

    if (!file || !(file instanceof File)) {
      throw errors.UPLOAD_ERROR()
    }

    const result = await Users.uploadProfilePicture(auth.user.id, file)

    return c.json(toSchema(UploadProfilePictureResponse, result))
  }
)
