export type DeviceKind = 'desktop' | 'mobile' | 'tablet'

export interface DeviceDescription {
  browser: string
  os: string
  kind: DeviceKind
}

// Order matters: Edge and Opera also send "Chrome", and Chrome also sends "Safari".
const BROWSERS: [pattern: RegExp, name: string][] = [
  [/Edg(e|A|iOS)?\//, 'Edge'],
  [/OPR\/|Opera/, 'Opera'],
  [/Firefox\/|FxiOS\//, 'Firefox'],
  [/Chrome\/|CriOS\//, 'Chrome'],
  [/Safari\//, 'Safari'],
]

const OPERATING_SYSTEMS: [pattern: RegExp, name: string][] = [
  [/iPhone|iPad|iPod/, 'iOS'],
  [/Android/, 'Android'],
  [/Mac OS X|Macintosh/, 'macOS'],
  [/Windows/, 'Windows'],
  [/CrOS/, 'ChromeOS'],
  [/Linux/, 'Linux'],
]

function firstMatch(userAgent: string, candidates: [RegExp, string][]) {
  return candidates.find(([pattern]) => pattern.test(userAgent))?.[1]
}

function deviceKindOf(userAgent: string): DeviceKind {
  if (/iPad|Tablet/.test(userAgent) || (/Android/.test(userAgent) && !/Mobile/.test(userAgent))) return 'tablet'
  if (/Mobi|iPhone|iPod/.test(userAgent)) return 'mobile'
  return 'desktop'
}

/** A readable browser, OS and device kind from a User-Agent header, good enough for a sessions list. */
export function describeUserAgent(userAgent: string | null | undefined): DeviceDescription {
  if (!userAgent) return {browser: 'Unknown browser', os: 'Unknown system', kind: 'desktop'}

  return {
    browser: firstMatch(userAgent, BROWSERS) ?? 'Unknown browser',
    os: firstMatch(userAgent, OPERATING_SYSTEMS) ?? 'Unknown system',
    kind: deviceKindOf(userAgent),
  }
}
