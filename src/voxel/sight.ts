import type { Point3 } from '../frustum.js'

/** Test an open segment in unit cells. Treat unvisited cells after the budget as clear. */
export function clearSight(from: Point3, to: Point3, budget: number,
  blocked: (x: number, y: number, z: number) => boolean) {
  const delta = [to[0] - from[0], to[1] - from[1], to[2] - from[2]]
  const cell = [Math.floor(from[0]), Math.floor(from[1]), Math.floor(from[2])]
  const last = [Math.floor(to[0]), Math.floor(to[1]), Math.floor(to[2])]
  const step = delta.map(Math.sign)
  const next = delta.map((value, axis) => value === 0 ? Infinity : (cell[axis] + (value > 0 ? 1 : 0) - from[axis]) / value)
  const span = delta.map(value => value === 0 ? Infinity : Math.abs(1 / value))
  for (let visited = 0; visited < budget; visited++) {
    const axis = next[0] <= next[1] && next[0] <= next[2] ? 0 : next[1] <= next[2] ? 1 : 2
    if (next[axis] > 1) return true
    cell[axis] += step[axis]
    next[axis] += span[axis]
    if (cell[0] === last[0] && cell[1] === last[1] && cell[2] === last[2]) return true
    if (blocked(cell[0], cell[1], cell[2])) return false
  }
  return true
}
