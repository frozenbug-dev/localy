import type {Readable} from 'node:stream'

import sharp from 'sharp'
import type {FitEnum} from 'sharp'

export interface ImageTransformOptions {
  quality?: number
  format?: 'webp' | 'jpeg' | 'png' | 'avif'
  width?: number
  height?: number
  fit?: keyof FitEnum
}

export function transformImageStream(input: Readable, options: ImageTransformOptions = {}): Readable {
  const {quality = 90, format = 'webp', width, height, fit = 'cover'} = options

  let transformer = sharp()

  if (width || height) {
    transformer = transformer.resize(width, height, {fit})
  }

  transformer = transformer[format]({quality})

  input.pipe(transformer)

  return transformer
}
