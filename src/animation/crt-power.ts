import { smoothstep } from './interpolation.js'

/** Collapse a CRT picture to a horizontal line, then a point and a fading afterglow.
 * Pass normalized shutdown progress, reversed for power-on. Width and height
 * multiply the live picture dimensions. Use glow for an additive phosphor layer.
 */
export function crtPower(progress: number) {
  if (!Number.isFinite(progress)) throw new RangeError('Expected finite CRT progress.')
  const vertical = smoothstep(.015, .35, progress)
  const horizontal = smoothstep(.29, .68, progress)
  const residual = smoothstep(.6, 1, progress)
  return {
    width: (1 - horizontal) + .012 * horizontal * (1 - residual),
    height: (1 - vertical) + .016 * vertical * (1 - residual),
    picture: 1 - smoothstep(.08, .35, progress),
    glow: smoothstep(.83, 1, vertical) * (1 - residual),
  }
}
