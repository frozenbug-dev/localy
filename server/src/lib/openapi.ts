import {writeFileSync} from 'node:fs'

import type {OpenAPIHono, OpenAPIObjectConfigure} from '@hono/zod-openapi'
import {Scalar} from '@scalar/hono-api-reference'

import {ENV} from '../env'

const apiInfo: OpenAPIObjectConfigure<any, any> = {
  openapi: '3.1.0',
  info: {
    version: '1.0.0',
    title: 'Trips API',
    description: '',
  },
}

export const Tag = {
  Users: {
    name: 'Users',
  },
  Members: {
    name: 'Members',
  },
  Projects: {
    name: 'Projects',
  },
  Publishing: {
    name: 'Publishing',
  },
} satisfies TagMap

export function registerOpenAPI(app: OpenAPIHono) {
  app.openAPIRegistry.registerComponent('securitySchemes', 'session', {
    type: 'apiKey',
    in: 'cookie',
    name: `${ENV.APP_NAME}.session_token`,
  })

  app.doc31('/api/openapi.json', apiInfo)

  app.get(
    '/api/openapi',
    Scalar({
      defaultHttpClient: {
        clientKey: 'curl',
        targetKey: 'js',
      },
      theme: 'default',
      hideModels: false,
      pageTitle: 'API Documentation',
      sources: [
        {url: '/api/openapi.json', title: 'API'},
        {url: '/api/auth/open-api/generate-schema', title: 'Auth'},
      ],
    })
  )

  return {
    generateSDK: () => {
      writeFileSync('openapi.json', JSON.stringify(app.getOpenAPI31Document(apiInfo as any), null, 2))
    },
  }
}

type TagMap = Record<
  string,
  {
    name: string
    description?: string
    externalDocs?: {url: string; description?: string}
  }
>
