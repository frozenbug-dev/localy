import {describe, expect, test} from 'vitest'

import {app} from '../../src/app'

describe('GET /health', () => {
  test('returns 200 Healthy', async () => {
    const res = await app.request('/health')

    expect(res.status).toBe(200)
    expect(await res.text()).toBe('Healthy')
  })
})
