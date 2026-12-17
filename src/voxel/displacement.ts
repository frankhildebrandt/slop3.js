import { faceOffsets } from './lattice.js'

type Vec3 = [number, number, number]
export interface Displacement { cell: Vec3; level: number }
export interface DisplacementGrid {
  index(x: number, y: number, z: number): number
  passable(x: number, y: number, z: number): boolean
  volume(x: number, y: number, z: number): number
}

/** Plan an all-or-nothing displacement into nearby cells or the free surface of a deep column. */
export class DisplacementSearch {
  constructor(private readonly grid: DisplacementGrid, private readonly capacity: number, private readonly ceiling: number,
    private readonly budget = 512) {
    if (!Number.isSafeInteger(capacity) || capacity < 1 || !Number.isSafeInteger(ceiling) || !Number.isSafeInteger(budget) || budget < 1) {
      throw new RangeError('Expected positive integer capacity and budget with a finite integer ceiling.')
    }
  }

  /** Find enough connected capacity before committing a block in a wet cell. */
  makeRoom(cell: Vec3, volume: number): Displacement[] | null {
    if (!Number.isSafeInteger(volume) || volume < 0) throw new RangeError('Invalid liquid volume.')
    if (!volume) return []
    const required = volume
    const queue = [cell]
    const seen = new Set([this.grid.index(...cell)])
    const edits: Displacement[] = []
    for (let cursor = 0; cursor < queue.length && cursor < this.budget; cursor++) {
      const [x, y, z] = queue[cursor]
      for (const [dx, dy, dz] of faceOffsets) {
        const next: Vec3 = [x + dx, y + dy, z + dz]
        if (!this.grid.passable(...next)) continue
        const key = this.grid.index(...next)
        if (seen.has(key)) continue
        seen.add(key)
        const depth = this.grid.volume(...next)
        const transfer = Math.min(this.capacity - depth, volume)
        if (transfer) {
          edits.push({ cell: next, level: depth + transfer })
          volume -= transfer
          if (!volume) return edits
        }
        queue.push(next)
      }
    }
    const shafts = new Set<string>()
    for (const [x, y, z] of queue) {
      const key = `${x},${z}`
      if (shafts.has(key)) continue
      if (shafts.size === 16) break
      shafts.add(key)
      const displaced = this.displaceUp(x, y, z, required)
      if (displaced) return displaced
    }
    return null
  }

  private displaceUp(x: number, y: number, z: number, volume: number): Displacement[] | null {
    const edits: Displacement[] = []
    for (let top = y + 1; top < this.ceiling && this.grid.passable(x, top, z); top++) {
      const depth = this.grid.volume(x, top, z)
      const transfer = Math.min(this.capacity - depth, volume)
      if (!transfer) continue
      edits.push({ cell: [x, top, z], level: depth + transfer })
      volume -= transfer
      if (!volume) return edits
    }
    return null
  }
}
