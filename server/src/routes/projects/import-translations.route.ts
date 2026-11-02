import {$, createRoute, z} from '@hono/zod-openapi'
import prettyBytes from 'pretty-bytes'

import {errors} from '../../lib/errors/catalog'
import {withAuthentication} from '../../lib/middlewares/auth.middleware'
import {Tag} from '../../lib/openapi'
import {createHono} from '../../lib/util/hono'
import {toSchema} from '../../lib/util/zod'
import {TranslationImport} from '../../verticals/translation-import'

const ImportFile = z.any().openapi({
  type: 'string',
  format: 'binary',
  description: `JSON or zip files (max ${prettyBytes(TranslationImport.MAX_UPLOAD_SIZE)} in total)`,
})

/** A repeated form field arrives as an array, but as a single value when the form has just one. */
function oneOrMany<Schema extends z.ZodType>(schema: Schema) {
  return z.union([schema, z.array(schema)])
}

export const importTranslations = $(createHono().use(withAuthentication()))
  .openapi(
    createRoute({
      method: 'get',
      path: '/translations/import/example.zip',
      summary: 'Download translations import example',
      description: 'A zip of example files laid out the way the import expects them; it imports unchanged.',
      operationId: 'downloadTranslationImportExample',
      tags: [Tag.Projects.name],
      responses: {
        200: {
          description: 'The example archive',
          content: {'application/zip': {schema: z.any().openapi({type: 'string', format: 'binary'})}},
        },
      },
    }),
    c =>
      c.body(new Uint8Array(TranslationImport.buildExampleArchive()), 200, {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${TranslationImport.EXAMPLE_ARCHIVE_NAME}"`,
      })
  )
  .openapi(
    createRoute({
      method: 'post',
      path: '/{projectId}/translations/import',
      summary: 'Import translations',
      description:
        'Imports JSON files laid out like the published files (`en.json`, `common/en.json`), loose or in zip archives. ' +
        'Missing languages, namespaces and keys are created; imported values overwrite existing translations.',
      operationId: 'importTranslations',
      tags: [Tag.Projects.name],
      request: {
        params: z.object({projectId: z.uuid()}),
        body: {
          content: {
            'multipart/form-data': {
              schema: z.object({
                files: oneOrMany(ImportFile),
                paths: oneOrMany(z.string())
                  .optional()
                  .openapi({description: "Each file's path relative to the picked folder, in the same order as files"}),
              }),
            },
          },
          description: 'Multipart form with the translation files',
        },
      },
      responses: {
        200: {
          description: 'Translations imported; the new rows sync to clients through Zero',
          content: {'application/json': {schema: TranslationImport.ImportTranslationsResult}},
        },
      },
    }),
    async c => {
      const auth = c.get('auth')
      if (auth.role !== 'user') throw errors.FORBIDDEN()
      const {projectId} = c.req.valid('param')

      const formData = await c.req.formData()
      const files = formData.getAll('files').filter(file => file instanceof File)
      if (files.length === 0) throw errors.INVALID_IMPORT({message: 'Choose at least one file to import.'})

      const paths = formData.getAll('paths')
      const uploads = files.map((file, index) => {
        const path = paths[index]
        return {file, path: typeof path === 'string' && path ? path : file.name}
      })

      const result = await TranslationImport.importTranslations(auth, {projectId, uploads})
      return c.json(toSchema(TranslationImport.ImportTranslationsResult, result))
    }
  )
