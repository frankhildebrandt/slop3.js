import type { Point3 } from '../frustum.js'
import type { Passable } from './voxel-field.js'

const neighbours: Point3[] = [[-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1]]
interface Budget { cellsPerLight: number, probes: number }

/** Share expensive visibility checks across light sources for one viewpoint and grid revision. */
export class LightProbes {
  private readonly cache = new Map<string, boolean>()

  constructor(private readonly passable: Passable, private readonly visible: (center: Point3) => boolean,
    private readonly budget: Budget) {
    if (![budget.cellsPerLight, budget.probes].every(v => Number.isSafeInteger(v) && v >= 0)) {
      throw new RangeError('Expected nonnegative integer limits.')
    }
    this.budget = { ...budget }
  }

  /** Search from the emitter through open faces, testing neighbour cell centers in breadth-first order. */
  near(emitter: Point3, reach: number) {
    if (!emitter.every(Number.isSafeInteger) || !Number.isSafeInteger(reach) || reach < 0) {
      throw new RangeError('Expected a cell and nonnegative integer reach.')
    }
    const queue = [{ cell: emitter, steps: 0 }]
    const visited = new Set([emitter.join(',')])
    for (let i = 0; i < queue.length && i < this.budget.cellsPerLight; i++) {
      const { cell: [x, y, z], steps } = queue[i]
      if (steps >= reach || this.cache.size >= this.budget.probes) break
      for (const [dx, dy, dz] of neighbours) {
        const cell: Point3 = [x + dx, y + dy, z + dz]
        const key = cell.join(',')
        if (visited.has(key)) continue
        visited.add(key)
        if (!this.passable(...cell)) continue
        let visible = this.cache.get(key)
        if (visible === undefined) {
          if (this.cache.size >= this.budget.probes) return false
          visible = this.visible([cell[0] + .5, cell[1] + .5, cell[2] + .5])
          this.cache.set(key, visible)
        }
        if (visible) return true
        queue.push({ cell, steps: steps + 1 })
      }
    }
    return false
  }
}
