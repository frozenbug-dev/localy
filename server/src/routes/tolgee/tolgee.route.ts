import {$, createRoute, OpenAPIHono, z} from '@hono/zod-openapi'
import type {MiddlewareHandler} from 'hono'
import {cors} from 'hono/cors'

import {useWideLog} from '../../lib/logger'
import {createHono} from '../../lib/util/hono'
import {ApiKeys, type ApiKeyPrincipal} from '../../verticals/api-keys'
import {TolgeeCompat} from '../../verticals/tolgee-compat'

// A subset of Tolgee's REST API (`/v2`, mounted at `/api/tolgee/v2`), so the Tolgee JS SDK's in-context editor works against Localy. The SDK runs
// on the customer's site and authenticates with a project API key, so these routes allow any origin and no cookies.
// They stay out of the OpenAPI document: their shapes are Tolgee's, not Localy's.

type TolgeeEnv = {Variables: {principal: ApiKeyPrincipal}}

/** The SDK sends repeated params (`languages=en&languages=de`); a single one arrives as a plain string. */
const QueryList = z.preprocess(value => (value === undefined ? [] : [value].flat()), z.array(z.string()))
const AnyJson = {content: {'application/json': {schema: z.unknown()}}}

const projectRoutes = $(createTolgeeHono().use(withMatchingProject()))
  .openapi(
    createRoute({
      method: 'get',
      path: '/languages',
      hide: true,
      responses: {200: {description: 'Project languages', ...AnyJson}},
    }),
    async c => c.json(await TolgeeCompat.listLanguages(c.var.principal))
  )
  .openapi(
    createRoute({
      method: 'get',
      path: '/translations/{languages}',
      hide: true,
      request: {
        params: z.object({languages: z.string()}),
        query: z.object({ns: z.string().optional()}),
      },
      responses: {200: {description: 'Translations by language', ...AnyJson}},
    }),
    async c => {
      const {languages} = c.req.valid('param')
      const {ns} = c.req.valid('query')
      const translations = await TolgeeCompat.exportTranslations(c.var.principal, {
        languageCodes: languages.split(','),
        namespaceName: ns,
      })
      return c.json(translations)
    }
  )
  .openapi(
    createRoute({
      method: 'get',
      path: '/translations',
      hide: true,
      request: {
        query: z.object({filterKeyName: QueryList, filterNamespace: QueryList, languages: QueryList}),
      },
      responses: {200: {description: 'The key with its translations', ...AnyJson}},
    }),
    async c => {
      const {filterKeyName, filterNamespace, languages} = c.req.valid('query')
      const [keyName] = filterKeyName
      if (!keyName) throw TolgeeCompat.tolgeeErrors.invalidRequest('filterKeyName is required.')

      const result = await TolgeeCompat.findKeyWithTranslations(c.var.principal, {
        keyName,
        namespaceName: filterNamespace[0],
        languageCodes: languages,
      })
      return c.json(result)
    }
  )
  .openapi(
    createRoute({
      method: 'post',
      path: '/keys/create',
      hide: true,
      request: {body: {content: {'application/json': {schema: TolgeeCompat.CreateKeyBody}}}},
      responses: {201: {description: 'Key created', ...AnyJson}},
    }),
    async c => c.json(await TolgeeCompat.createKey(c.var.principal, c.req.valid('json')), 201)
  )
  .openapi(
    createRoute({
      method: 'put',
      path: '/keys/{id}/complex-update',
      hide: true,
      request: {
        params: z.object({id: z.uuid()}),
        body: {content: {'application/json': {schema: TolgeeCompat.UpdateKeyBody}}},
      },
      responses: {200: {description: 'Key updated', ...AnyJson}},
    }),
    async c => {
      const {id} = c.req.valid('param')
      return c.json(await TolgeeCompat.updateKey(c.var.principal, {keyId: id, body: c.req.valid('json')}))
    }
  )
  // Localy has no tags or branches. The editor shows no tag picker without `keys.edit`, and ignores a missing branch.
  .get('/tags', c => c.json({_embedded: {tags: []}, page: {size: 0, totalElements: 0, totalPages: 0, number: 0}}))
  .get('/branches/find', c => c.json({code: 'branch_not_found'}, 404))

export const tolgeeRouter = createTolgeeHono()
  .use(
    cors({
      origin: '*',
      allowMethods: ['GET', 'POST', 'PUT', 'DELETE'],
      allowHeaders: ['X-API-Key', 'Content-Type', 'X-Tolgee-SDK-Type', 'X-Tolgee-SDK-Version'],
    })
  )
  .use(withApiKey())
  .get('/api-keys/current-permissions', async c => c.json(await TolgeeCompat.describePermissions(c.var.principal)))
  // The SDK calls `/projects/...` for keys that name their project and `/projects/{id}/...` when it's configured
  // with a `projectId`; both act on the key's project.
  .route('/projects', projectRoutes)
  .route('/projects/:projectId', projectRoutes)
  .onError((error, c) => {
    const {status, body} = TolgeeCompat.toTolgeeErrorResponse(error)
    if (status >= 500) useWideLog().error(error as Error)
    return c.json(body, status)
  })

/**
 * The in-context editor links to `{apiUrl}/projects/{id}/translations/single?key=&ns=` (Tolgee's web app), which
 * lands next to the API rather than under `/v2`. It's a plain browser navigation, so there's no API key.
 */
export const tolgeePlatformLinks = createHono().openapi(
  createRoute({
    method: 'get',
    path: '/projects/{projectId}/translations/single',
    hide: true,
    request: {
      params: z.object({projectId: z.uuid()}),
      query: z.object({key: z.string().optional(), ns: z.string().optional()}),
    },
    responses: {302: {description: 'Redirect to the translations page'}, 404: {description: 'No such project'}},
  }),
  async c => {
    const {projectId} = c.req.valid('param')
    const {key, ns} = c.req.valid('query')
    const location = await TolgeeCompat.resolvePlatformLink({projectId, keyName: key, namespaceName: ns})
    return location ? c.redirect(location) : c.notFound()
  }
)

function createTolgeeHono() {
  return new OpenAPIHono<TolgeeEnv>({
    defaultHook(result) {
      if (!result.success) throw TolgeeCompat.tolgeeErrors.invalidRequest(z.prettifyError(result.error))
    },
  })
}

function withApiKey(): MiddlewareHandler<TolgeeEnv> {
  return async (c, next) => {
    const key = c.req.header('X-API-Key')
    const principal = key ? await ApiKeys.authenticateApiKey(key) : null
    if (!principal) throw TolgeeCompat.tolgeeErrors.invalidApiKey()

    c.set('principal', principal)
    await next()
  }
}

function withMatchingProject(): MiddlewareHandler<TolgeeEnv> {
  return async (c, next) => {
    const projectId = c.req.param('projectId')
    if (projectId !== undefined && projectId !== c.var.principal.project.id) {
      throw TolgeeCompat.tolgeeErrors.projectNotFound()
    }
    await next()
  }
}
