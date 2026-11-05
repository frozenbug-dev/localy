import {sql} from 'drizzle-orm'

import {db} from '../db/client'
import {auth} from '../lib/auth'
import {USER_MEDIA_PREFIX} from '../lib/constants'
import {createHono} from '../lib/util/hono'
import {mcpRouter} from './mcp/mcp.route'
import {importMembers} from './members/import.route'
import {importTranslations} from './projects/import-translations.route'
import {uploadProjectLogo} from './projects/upload-logo.route'
import {publishTargets} from './publish-targets/publish-targets.route'
import {tolgeePlatformLinks, tolgeeRouter} from './tolgee/tolgee.route'
import {serveUserMedia} from './user-media/serve.route'
import {uploadProfilePicture} from './users/upload-profile-picture.route'
import {zeroRouter} from './zero/zero.routes'

export const router = createHono()
  .get('/health', async c => {
    await db.execute(sql`select 1 + 1`)
    return c.text('Healthy')
  })
  .all('/api/auth/*', c => auth.handler(c.req.raw))
  // OAuth discovery for MCP clients (authorization server + protected resource metadata) lives at
  // the origin's root, outside better-auth's base path, so it's forwarded explicitly.
  .all('/.well-known/*', c => auth.handler(c.req.raw))
  .route('/api/zero', zeroRouter)
  .route('/api/mcp', mcpRouter)
  .route('/api/users/me/profile-picture', uploadProfilePicture)
  .route('/api/members/import', importMembers)
  .route('/api/projects', uploadProjectLogo)
  .route('/api/projects', publishTargets)
  .route('/api/projects', importTranslations)
  .route(USER_MEDIA_PREFIX, serveUserMedia)
  // The Tolgee SDK appends `/v2/...` to its `apiUrl`, which users set to `<origin>/api/tolgee`.
  .route('/api/tolgee/v2', tolgeeRouter)
  .route('/api/tolgee', tolgeePlatformLinks)
