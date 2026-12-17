import type { Point3 } from '../frustum.js'

export interface VoxelHit { cell: Point3, distance: number, axis: number }
type Occupied = (x: number, y: number, z: number) => boolean

/** Trace a finite ray in unit cells. Distances are world units. Ties prefer X, Y, Z. Axis -1 means starting inside. */
export function firstVoxel(origin: Point3, direction: Point3, reach: number, occupied: Occupied): VoxelHit | undefined {
  return visitVoxels(origin, direction, reach, (cell, _, distance, _end, axis) => {
    if (occupied(...cell)) return { cell, distance, axis }
  })
}

type Vector = [number, number, number]
type Visit<T> = (cell: Vector, unit: Vector, entry: number, exit: number, axis: number) => T | undefined

/** Visit cell intervals until the callback returns a value. The cell and unit direction are borrowed until then. */
export function visitVoxels<T>(origin: Point3, direction: Point3, reach: number, visit: Visit<T>): T | undefined {
  const length = Math.hypot(...direction)
  if (!origin.every(Number.isFinite) || !Number.isFinite(length) || !Number.isFinite(reach) || reach < 0) {
    throw new RangeError('Expected a finite ray with nonnegative reach.')
  }
  if (!length) return
  const delta = direction.map(value => value / length) as Vector
  const sign = delta.map(Math.sign)
  const cell = origin.map((v, i) => sign[i] < 0 ? Math.ceil(v) - 1 : Math.floor(v)) as Vector
  const step = delta.map(v => Math.abs(1 / v))
  const next = delta.map((v, i) => v === 0 ? Infinity : (cell[i] + Number(v > 0) - origin[i]) / v)
  let axis = origin.findIndex((v, i) => sign[i] !== 0 && Number.isInteger(v))
  for (let distance = 0; distance <= reach;) {
    const boundary = Math.min(next[0], next[1], next[2])
    const result = visit(cell, delta, distance, Math.min(boundary, reach), axis)
    if (result !== undefined) return result
    distance = boundary
    axis = -1
    for (let i = 0; i < 3; i++) {
      if (Math.abs(next[i] - distance) >= 1e-10) continue
      if (axis < 0) axis = i
      cell[i] += sign[i]
      next[i] += step[i]
    }
  }
}
