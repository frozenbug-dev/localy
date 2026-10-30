import type {EvlogVariables} from 'evlog/hono'
import type {Context, Next} from 'hono'

import {useWideLog} from '../logger'

interface RequestContext {
  userAgent: string | undefined
  clientIp: string | undefined
  country: string | undefined
  region: string | undefined
  city: string | undefined
  lat: string | undefined
  lon: string | undefined
}

type ReqMiddlewareContext = {Variables: EvlogVariables['Variables'] & {request: RequestContext}}

export function withRequestContext() {
  return async (c: Context<ReqMiddlewareContext>, next: Next) => {
    const xForwardedFor = c.req.header('x-forwarded-for')
    const xRealIp = c.req.header('x-real-ip')

    const cfIp = c.req.header('cf-connecting-ip')
    const cfVisitor = c.req.header('cf-visitor')
    const visitorData: {country: string} | undefined = cfVisitor ? JSON.parse(cfVisitor) : undefined

    const cloudfrontCountry = c.req.header('CloudFront-Viewer-Country')
    const cloudfrontRegion = c.req.header('CloudFront-Viewer-Country-Region')
    const cloudfrontCity = c.req.header('CloudFront-Viewer-City')
    const cloudfrontLat = c.req.header('CloudFront-Viewer-Latitude')
    const cloudfrontLon = c.req.header('CloudFront-Viewer-Longitude')

    const context = {
      userAgent: c.req.header('user-agent'),
      clientIp: cfIp || (xForwardedFor?.split(',')[0] || xRealIp)?.trim(),
      country: visitorData?.country || cloudfrontCountry,
      region: cloudfrontRegion,
      city: cloudfrontCity,
      lat: cloudfrontLat,
      lon: cloudfrontLon,
    }

    c.set('request', context)

    const log = useWideLog()
    log.set({request: context})

    await next()
  }
}
