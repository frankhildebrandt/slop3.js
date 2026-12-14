import type { Point3 } from '../frustum.js'

export interface VoxelHit { cell: Point3, distance: number, axis: number }
type Occupied = (x: number, y: number, z: number) => boolean

/** Trace a finite ray in unit cells. Distances are world units. Ties prefer X, Y, Z. Axis -1 means starting inside. */
export function firstVoxel(origin: Point3, direction: Point3, reach: number, occupied: Occupied): VoxelHit | undefined {
  const length = Math.hypot(...direction)
  if (!origin.every(Number.isFinite) || !Number.isFinite(length) || !Number.isFinite(reach) || reach < 0) {
    throw new RangeError('Expected a finite ray with nonnegative reach.')
  }
  if (!length) return
  const delta = direction.map(value => value / length)
  const sign = delta.map(Math.sign)
  const cell = origin.map((v, i) => sign[i] < 0 ? Math.ceil(v) - 1 : Math.floor(v))
  const step = delta.map(v => Math.abs(1 / v))
  const next = delta.map((v, i) => v === 0 ? Infinity : (cell[i] + Number(v > 0) - origin[i]) / v)
  let axis = origin.findIndex((v, i) => sign[i] !== 0 && Number.isInteger(v))
  for (let distance = 0; distance <= reach;) {
    const [x, y, z] = cell
    if (occupied(x, y, z)) return { cell: [x, y, z], distance, axis }
    distance = Math.min(next[0], next[1], next[2])
    axis = -1
    for (let i = 0; i < 3; i++) {
      if (Math.abs(next[i] - distance) >= 1e-10) continue
      if (axis < 0) axis = i
      cell[i] += sign[i]
      next[i] += step[i]
    }
  }
}
