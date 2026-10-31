import {defineErrorCatalog} from 'evlog'

export const errors = defineErrorCatalog('localy', {
  INTERNAL_ERROR: {
    status: 500,
    message: 'An unknown error occurred on our server. Please try again later or contact our team.',
  },
  FORBIDDEN: {
    status: 403,
    message: 'You are not authorized to perform this action.',
  },
  UNAUTHORIZED: {
    status: 401,
    message: 'This request is unauthenticated. Please provide a valid session.',
  },
  VALIDATION_ERROR: {
    status: 422,
    message: 'The request contains invalid fields. Please review the details section to send a correct request.',
  },
  NOT_FOUND: {
    status: 404,
    message: ({resource}: {resource: string}) => `The ${resource} does not exist or was removed.`,
  },
  UPLOAD_ERROR: {
    status: 400,
    message: 'File could not be uploaded.',
  },
  INVALID_IMPORT: {
    status: 400,
    message: 'The file could not be imported. Check the file format and the required columns.',
  },
  PUBLISH_TARGET_UNREACHABLE: {
    status: 400,
    message: ({reason}: {reason: string}) => `Could not write to the storage: ${reason}`,
  },
  UNIQUE_VIOLATION: {
    status: 404,
    message: ({resource}: {resource: string}) => `The ${resource} already exists.`,
  },
})

declare module 'evlog' {
  interface RegisteredErrorCatalogs {
    localy: typeof errors
  }
}
