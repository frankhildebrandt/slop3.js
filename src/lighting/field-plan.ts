import type { Point3 } from '../frustum.js'
import type { LightSeed } from './voxel-field.js'

interface Column { x: number, z: number, revision: number }
type Origin = [number, number, number]
const equal = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i])

/** Plan one aligned light field at a time. Reset after any failed or abandoned build. */
export class FieldPlan {
  private origin?: Origin
  private lights?: number[]
  private columns: number[] = []

  constructor(private readonly size: number, private readonly width: number, private readonly height: number,
    private readonly depth = width) {
    if (![size, width, height, depth, width * height * depth].every(n => Number.isSafeInteger(n) && n > 0)) {
      throw new RangeError('Invalid light field dimensions.')
    }
  }

  reset() {
    this.origin = undefined
    this.lights = undefined
    this.columns = []
  }

  /** Return the field origin on chunk crossings or explicit refresh. Treat the result as immutable. */
  follow(focus: Point3, refresh = false) {
    const x = this.align(focus[0], this.width), y = this.align(focus[1], this.height), z = this.align(focus[2], this.depth)
    const last = this.origin
    if (last && last[0] === x && last[1] === y && last[2] === z) return refresh ? last : undefined
    this.lights = undefined
    this.origin = [x, y, z]
    return this.origin
  }

  private align(value: number, span: number) {
    return Math.floor(value / this.size) * this.size + Math.floor((this.size - span) / 2)
  }

  /** Record the in-bounds light multiset and the ordered list of reachable column revisions. */
  changed(sources: readonly LightSeed[], columns: readonly Column[]) {
    if (!this.origin) throw new Error('Follow the focus before checking field inputs.')
    const [ox, oy, oz] = this.origin
    const { width, height, depth } = this
    const keys = sources.map(({ cell, tone }) => {
      const x = cell[0] - ox, y = cell[1] - oy, z = cell[2] - oz
      const key = x + width * (y + height * (z + depth * tone))
      if (x < 0 || x >= width || y < 0 || y >= height || z < 0 || z >= depth || tone < 0 ||
        ![x, y, z, tone, key].every(Number.isSafeInteger)) throw new RangeError('Invalid field source.')
      return key
    }).sort((a, b) => a - b)
    const revisions: number[] = []
    for (const column of columns) revisions.push(column.x, column.z, column.revision)
    if (this.lights && equal(keys, this.lights) && equal(revisions, this.columns)) return false
    this.lights = keys
    this.columns = revisions
    return true
  }
}
