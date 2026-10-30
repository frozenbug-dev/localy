import {$, createRoute, z} from '@hono/zod-openapi'
import prettyBytes from 'pretty-bytes'

import {errors} from '../../lib/errors/catalog'
import {withAuthentication, onlyOrgAdmin} from '../../lib/middlewares/auth.middleware'
import {Tag} from '../../lib/openapi'
import {createHono} from '../../lib/util/hono'
import {toSchema} from '../../lib/util/zod'
import {Members} from '../../verticals/members'

export const importMembers = $(createHono().use(withAuthentication(), onlyOrgAdmin())).openapi(
  createRoute({
    method: 'post',
    path: '/',
    summary: 'Import members',
    operationId: 'importMembers',
    tags: [Tag.Members.name],
    request: {
      body: {
        content: {
          'multipart/form-data': {
            schema: z.object({
              file: z.any().openapi({
                type: 'string',
                format: 'binary',
                description: `CSV or XLSX file with Full Name and Email columns (max ${prettyBytes(Members.MAX_FILE_SIZE)})`,
              }),
            }),
          },
        },
        description: 'Multipart form with the member import file',
      },
    },
    responses: {
      200: {
        description: 'Members imported successfully',
        content: {
          'application/json': {
            schema: Members.ImportMembersResult,
          },
        },
      },
    },
  }),
  async c => {
    const auth = c.get('auth')

    if (auth.role !== 'user') throw errors.FORBIDDEN()

    const formData = await c.req.formData()
    const file = formData.get('file')

    if (!file || !(file instanceof File)) {
      throw errors.INVALID_IMPORT()
    }

    const result = await Members.importMembers({organization: auth.organization, file, headers: c.req.raw.headers})

    return c.json(toSchema(Members.ImportMembersResult, result))
  }
)
