import { checkStep } from './grid.js'
import type { Neighbours } from './ring.js'

type Sample<T> = (u: number, v: number, weight: number, rim: boolean) => T

/** Visit a square patch in row order. Weight goes from zero at detail to one at distance. Snap rim points to the far mesh. */
export function blendGrid<T>(span: number, step: number, neighbours: Neighbours, sample: Sample<T>): T[] {
  checkStep(span, step)
  const adjacent: [number, number][] = []
  for (let dz = -1; dz <= 1; dz++) {
    for (let dx = -1; dx <= 1; dx++) if (neighbours(dx, dz) === 'near') adjacent.push([dx * span, dz * span])
  }
  const points: T[] = []
  for (let v = 0; v <= span; v += step) {
    for (let u = 0; u <= span; u += step) {
      let rim = false
      for (let dz = v === 0 ? -1 : 0; dz <= (v === span ? 1 : 0); dz++) {
        for (let dx = u === 0 ? -1 : 0; dx <= (u === span ? 1 : 0); dx++) rim ||= neighbours(dx, dz) === 'far'
      }
      let distance = span
      for (const [x, z] of adjacent) {
        distance = Math.min(distance, Math.max(0, x - u, u - (x + span), z - v, v - (z + span)))
      }
      const t = distance / span
      points.push(sample(u, v, rim ? 1 : t * t * (3 - 2 * t), rim))
    }
  }
  return points
}
