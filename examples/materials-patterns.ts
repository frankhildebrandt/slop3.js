import { cells, fbm, ramp, smooth, warp } from 'slop3.js/materials/patterns'
import type { Sampler } from 'slop3.js/materials'

/** Distort periodic cells to draw dark veins through a stone slab. */
export function veinedStone(seed: number): Sampler {
  return (u, v) => {
    const [x, y] = warp(u, v, 4, seed, .14)
    const vein = smooth(.01, .08, cells(x, y, 6, seed).boundary)
    const grain = fbm(u, v, 16, seed + 1)
    const color = ramp([[24, 34, 44], [64, 104, 102], [186, 212, 202]], grain * vein)
    return { color, height: .4 + .12 * vein + .08 * grain, roughness: .26 + .24 * grain }
  }
}
