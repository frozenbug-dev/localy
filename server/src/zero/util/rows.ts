import {ZeroError} from './errors'

export class ZeroNotFound extends ZeroError {
  constructor(entity: string) {
    super(`${entity} not found.`)
    this.type = 'NOT_FOUND'
  }
}

export function orNotFound<T>(row: T | undefined, entity: string): T {
  if (!row) throw new ZeroNotFound(entity)
  return row
}
