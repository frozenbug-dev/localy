export class ZeroError extends Error {
  type: string

  constructor(message: string) {
    super(message)
    this.type = 'ZERO_ERROR'
  }
}

export class ZeroUnauthorized extends ZeroError {
  constructor() {
    super('You need to log in to do this action.')
    this.type = 'UNAUTHORIZED'
  }
}

export class ZeroForbidden extends ZeroError {
  constructor() {
    super("You don't have the required permissions to do this action.")
    this.type = 'FORBIDDEN'
  }
}
