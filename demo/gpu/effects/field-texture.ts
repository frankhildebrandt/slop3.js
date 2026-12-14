import type { ImageSpec, Inputs } from './stage.js'

/** A tightly packed scalar or RGBA field, updated in place across slider changes. */
export function field<R>(stage: Inputs<R>, side: number, format: ImageSpec['format'], depth = 1) {
  return stage.texture({ size: side, format, depth })
}
