/** API error bodies are plain objects; forms (see `FormError`) only show `Error` instances. */
export function toApiError(error: unknown) {
  if (error instanceof Error) return error

  const message =
    error && typeof error === 'object' && 'message' in error && typeof error.message === 'string'
      ? error.message
      : 'Something went wrong. Please try again.'
  return new Error(message)
}
