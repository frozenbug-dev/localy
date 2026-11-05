import type {ContentfulStatusCode} from 'hono/utils/http-status'

import {ZeroForbidden} from '../../zero/util/errors'
import {ZeroNotFound} from '../../zero/util/rows'

/** The Tolgee SDK reads `code` from error bodies and shows its own message for the codes it knows. */
export class TolgeeApiError extends Error {
  code: string
  status: ContentfulStatusCode

  constructor({code, status, message}: {code: string; status: ContentfulStatusCode; message: string}) {
    super(message)
    this.code = code
    this.status = status
  }
}

export const tolgeeErrors = {
  invalidApiKey: () =>
    new TolgeeApiError({code: 'invalid_project_api_key', status: 401, message: 'The API key is invalid.'}),
  forbidden: () =>
    new TolgeeApiError({
      code: 'operation_not_permitted',
      status: 403,
      message: "The API key's user isn't allowed to do this.",
    }),
  projectNotFound: () =>
    new TolgeeApiError({
      code: 'project_not_found',
      status: 404,
      message: "The API key doesn't belong to this project.",
    }),
  keyNotFound: () => new TolgeeApiError({code: 'key_not_found', status: 404, message: 'The key does not exist.'}),
  keyExists: () => new TolgeeApiError({code: 'key_exists', status: 400, message: 'The key already exists.'}),
  languageNotFound: (tag: string) =>
    new TolgeeApiError({code: 'language_not_found', status: 404, message: `The project has no language "${tag}".`}),
  invalidRequest: (message: string) => new TolgeeApiError({code: 'request_validation_error', status: 400, message}),
}

/** Maps anything thrown while handling a request to a Tolgee error body. */
export function toTolgeeErrorResponse(error: unknown) {
  const tolgeeError = asTolgeeError(error)
  return {status: tolgeeError.status, body: {code: tolgeeError.code, message: tolgeeError.message}}
}

function asTolgeeError(error: unknown) {
  if (error instanceof TolgeeApiError) return error
  // Zero mutators enforce project roles and translator languages again; their errors mean the same here.
  if (error instanceof ZeroForbidden) return tolgeeErrors.forbidden()
  if (isMutatorValidationError(error)) return tolgeeErrors.invalidRequest(error.message)
  if (error instanceof ZeroNotFound) {
    return new TolgeeApiError({code: 'resource_not_found', status: 404, message: error.message})
  }
  return new TolgeeApiError({code: 'unexpected_error', status: 500, message: 'Something went wrong on our side.'})
}

/** Zero mutators validate their arguments, e.g. Localy key names can't contain spaces. Zero doesn't export the class. */
function isMutatorValidationError(error: unknown): error is Error {
  return error instanceof Error && error.name === 'InputValidationError'
}
