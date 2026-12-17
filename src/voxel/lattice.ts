type Cell = [number, number, number]

export const cardinalOffsets = [[-1, 0], [1, 0], [0, -1], [0, 1]] as const
/** Column order for voxel/neighborhood. X changes fastest within each row of diagonal offsets. */
export const planeOffsets = [...cardinalOffsets, [-1, -1], [1, -1], [-1, 1], [1, 1]] as const
export const faceOffsets = [[-1, 0, 0], [1, 0, 0], [0, 0, -1], [0, 0, 1], [0, 1, 0], [0, -1, 0]] as const

/** Address X-fastest voxel planes with optional world origin and packed array offset. */
export class CellLattice {
  readonly area: number
  private readonly x: number
  private readonly y: number
  private readonly z: number

  constructor(readonly width: number, readonly depth = width, origin: Cell = [0, 0, 0], readonly offset = 0) {
    this.area = width * depth
    if (width < 1 || depth < 1 || ![width, depth, this.area, ...origin, offset].every(Number.isSafeInteger)) {
      throw new RangeError('Expected integer dimensions, origin and offset.')
    }
    this.x = origin[0]
    this.y = origin[1]
    this.z = origin[2]
  }

  index(x: number, y: number, z: number) {
    return this.offset + (x - this.x) + this.width * (z - this.z + this.depth * (y - this.y))
  }

  height(index: number) {
    return this.y + Math.floor((index - this.offset) / this.area)
  }

  coordinates(index: number): Cell {
    const address = index - this.offset
    const y = Math.floor(address / this.area)
    const layer = address - y * this.area
    return [layer % this.width + this.x, this.y + y, Math.floor(layer / this.width) + this.z]
  }
}
