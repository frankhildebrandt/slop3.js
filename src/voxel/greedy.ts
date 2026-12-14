import type { Point3 } from '../frustum.js'

export interface VoxelQuad {
  tile: number
  /** Face order is -X, +X, -Y, +Y, -Z, +Z. */
  face: number
  normal: Point3
  points: readonly [Point3, Point3, Point3, Point3]
  indices: readonly number[]
}

type FaceMask = Uint16Array | Uint32Array

function rectangle(mask: FaceMask, side: number, x: number, y: number, value: number) {
  let width = 1, height = 1
  while (x + width < side && mask[y * side + x + width] === value) width++
  rows: while (y + height < side) {
    const start = (y + height) * side + x
    for (let i = 0; i < width; i++) if (mask[start + i] !== value) break rows
    height++
  }
  for (let row = y; row < y + height; row++) mask.fill(0, row * side + x, row * side + x + width)
  return [width, height]
}

/** Merge exposed voxel faces with matching material, plane and direction. */
export class GreedyFaces {
  private readonly planes = new Map<number, FaceMask>()

  constructor(private readonly size: number) {
    if (!Number.isSafeInteger(size) || size < 1) throw new RangeError('Expected a positive integer tile size.')
  }

  /** Replace one local face. Zero means empty, so only a plane using tile 65535 needs a wider mask. */
  add(cell: Point3, axis: 0 | 1 | 2, sign: -1 | 1, tile: number) {
    if (!Number.isInteger(tile) || tile < 0 || tile > 65535 || !cell.every(x => Number.isInteger(x) && x >= 0 && x < this.size)) {
      throw new RangeError('Expected local cell coordinates and a 16-bit unsigned tile index.')
    }
    const face = axis * 2 + Number(sign > 0)
    const plane = face * (this.size + 1) + cell[axis] + Number(sign > 0)
    let mask = this.planes.get(plane)
    if (!mask) this.planes.set(plane, mask = new Uint16Array(this.size ** 2))
    if (tile === 65535 && mask instanceof Uint16Array) this.planes.set(plane, mask = new Uint32Array(mask))
    mask[cell[(axis + 2) % 3] * this.size + cell[(axis + 1) % 3]] = tile + 1
  }

  /** Consume the queued faces in plane insertion order, then in row order. */
  flush(emit: (quad: VoxelQuad) => void) {
    const size = this.size
    for (const [plane, mask] of this.planes) {
      const face = Math.floor(plane / (size + 1)), axis = Math.floor(face / 2)
      const normal: [number, number, number] = [0, 0, 0]
      const sign = face % 2 === 1 ? 1 : -1
      normal[axis] = sign
      const indices = sign > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]
      const point = (x: number, y: number): Point3 => {
        const p: [number, number, number] = [0, 0, 0]
        p[axis] = plane % (size + 1)
        p[(axis + 1) % 3] = x
        p[(axis + 2) % 3] = y
        return p
      }
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const value = mask[y * size + x]
        if (!value) continue
        const [w, h] = rectangle(mask, size, x, y, value)
        emit({ tile: value - 1, face, normal, indices,
          points: [point(x, y), point(x + w, y), point(x + w, y + h), point(x, y + h)] })
      }
    }
    this.planes.clear()
  }
}
