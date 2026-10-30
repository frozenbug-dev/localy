import {hash as _hash, type Options, verify as _verify} from '@node-rs/argon2'

const opts: Options = {
  memoryCost: 65536,
  timeCost: 3,
  parallelism: 4,
  algorithm: 2,
}

export async function hash(password: string) {
  const result = await _hash(password, opts)
  return result
}

export async function verify(data: {password: string; hash: string}) {
  const {password, hash} = data
  const result = await _verify(hash, password, opts)
  return result
}
