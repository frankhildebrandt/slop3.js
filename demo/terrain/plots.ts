import type { Point } from '../drawing.js'
import { stroke } from '../core/route-drawing.js'
import type { Context } from './drawing.js'

/** Candidate positions are shared by the thinning and grouping examples. */
export function plotSites() {
  const random = (n: number) => (Math.imul(n ^ n << 7, 0x6d2b79f5) >>> 0) / 2 ** 32
  return Array.from({ length: 184 }, (_, i) => {
    const x = Math.floor(random(i * 7 + 12) * 24), z = Math.floor(random(i * 67 + 9) * 14)
    const slope = Math.round(45 + 40 * Math.cos(x * .42 + z * .32) + random(i) * 10)
    return { x, z, slope, height: random(117 * i + 13) * 4 + 2, species: slope > 52 ? 'fir' : 'ash' }
  })
}

export function plotGrid(ctx: Context, at: (x: number, z: number) => Point, spacing: number) {
  for (let x = spacing; x < 24; x += spacing) stroke(ctx, [at(x, 0), at(x, 14)], 1.5, '#839df9')
  for (let z = spacing; z < 14; z += spacing) stroke(ctx, [at(0, z), at(24, z)], 1.5, '#839df9')
}
