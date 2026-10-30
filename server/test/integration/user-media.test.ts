import {describe, expect, test} from 'vitest'

import {app} from '../../src/app'

describe('GET /user-media/*', () => {
  test('returns 404 for a missing file instead of an empty 200', async () => {
    const response = await app.request('/user-media/does-not-exist.webp')

    expect(response.status).toBe(404)
  })

  test('rejects paths that escape the storage folder', async () => {
    const response = await app.request('/user-media/..%2F..%2Fpackage.json')

    expect(response.status).toBe(404)
  })
})
