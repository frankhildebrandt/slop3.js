import type { Point3 } from '../frustum.js'
import type { Passable } from '../lighting/voxel-field.js'

/** Incremental six-neighbour flood for one fixed origin and layout. Rebuild when passability changes. */
export class CellReach {
  private readonly levels
  private readonly queue: number[]
  private readonly side
  private readonly plane
  private readonly steps
  private readonly center
  private cursor = 0

  constructor(private readonly origin: Point3, private readonly radius: number, private readonly passable: Passable) {
    if (!origin.every(Number.isSafeInteger) || !Number.isInteger(radius) || radius < 0 || radius > 254) {
      throw new RangeError('Expected a cell and an integer radius from 0 to 254.')
    }
    this.origin = [...origin]
    this.side = radius * 2 + 1
    this.plane = this.side ** 2
    this.steps = [-1, 1, -this.side, this.side, -this.plane, this.plane]
    this.center = radius * (1 + this.side + this.plane)
    this.levels = new Uint8Array(this.plane * this.side)
    this.queue = passable(...origin) ? [this.center] : []
    this.levels[this.center] = 1
  }

  /** Count the last step onto a solid face, without propagating through it. */
  reaches([x, y, z]: Point3, steps = this.radius) {
    if (!Number.isInteger(steps) || steps < 0 || steps > this.radius || ![x, y, z].every(Number.isSafeInteger)) {
      throw new RangeError('Expected a cell and a step count within the flood radius.')
    }
    const [ox, oy, oz] = this.origin
    x -= ox
    y -= oy
    z -= oz
    if (!this.queue.length || Math.abs(x) + Math.abs(y) + Math.abs(z) > steps) return false
    const { center, side, plane, levels, queue } = this
    const target = center + x + y * side + z * plane
    while (!levels[target] && this.cursor < queue.length) {
      const current = queue[this.cursor]
      const level = levels[current]
      if (level > steps) break
      this.cursor++
      for (const offset of this.steps) {
        const next = current + offset
        if (levels[next]) continue
        levels[next] = level + 1
        const nx = next % side + ox - this.radius
        const ny = Math.floor(next / side) % side + oy - this.radius
        const nz = Math.floor(next / plane) + oz - this.radius
        if (this.passable(nx, ny, nz)) queue.push(next)
      }
    }
    return levels[target] > 0 && levels[target] <= steps + 1
  }
}
