import {errors} from '../../lib/errors/catalog'
import {createHono} from '../../lib/util/hono'
import {UserMedia} from '../../verticals/user-media'

export const serveUserMedia = createHono().get('/*', async c => {
  try {
    const {stream, mimeType} = await UserMedia.serveFile(c.req.path)
    return c.body(stream, 200, {
      'Content-Type': mimeType,
    })
  } catch {
    throw errors.NOT_FOUND({resource: 'file'})
  }
})
