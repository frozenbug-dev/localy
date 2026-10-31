import {describe, expect, it} from 'vitest'

import {describeUserAgent} from './user-agent'

describe('describeUserAgent', () => {
  it('recognizes Chrome on macOS', () => {
    const userAgent =
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36'
    expect(describeUserAgent(userAgent)).toEqual({browser: 'Chrome', os: 'macOS', kind: 'desktop'})
  })

  it('recognizes Edge on Windows rather than Chrome', () => {
    const userAgent =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36 Edg/141.0.0.0'
    expect(describeUserAgent(userAgent)).toEqual({browser: 'Edge', os: 'Windows', kind: 'desktop'})
  })

  it('recognizes Safari on iPhone as mobile', () => {
    const userAgent =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
    expect(describeUserAgent(userAgent)).toEqual({browser: 'Safari', os: 'iOS', kind: 'mobile'})
  })

  it('treats Android without "Mobile" as a tablet', () => {
    const userAgent =
      'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36'
    expect(describeUserAgent(userAgent)).toEqual({browser: 'Chrome', os: 'Android', kind: 'tablet'})
  })

  it('falls back when there is no user agent', () => {
    expect(describeUserAgent(null)).toEqual({browser: 'Unknown browser', os: 'Unknown system', kind: 'desktop'})
  })
})
