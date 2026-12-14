import type { Point3 } from '../frustum.js'
import type { VoxelQuad } from './greedy.js'
import type { SurfaceMesh } from './surfaces.js'

type Detail = Omit<SurfaceMesh, 'bounds'>

export interface AtlasMesh {
  positions: Float32Array<ArrayBuffer>
  normals: Int8Array<ArrayBuffer>
  colors: Uint8Array<ArrayBuffer>
  tiles: Uint16Array<ArrayBuffer>
  shades: Uint8Array<ArrayBuffer>
  indices: Uint32Array<ArrayBuffer>
}

/** Combine tiled primitives with both a fallback RGB color and a separate material and shade for each vertex. */
export class AtlasMeshBuilder {
  private readonly positions: number[] = []
  private readonly normals: number[] = []
  private readonly colors: number[] = []
  private readonly tiles: number[] = []
  private readonly shades: number[] = []
  private readonly indices: number[] = []

  constructor(private readonly palette: Uint8Array, private readonly side: number) {
    if (!Number.isInteger(side) || side < 1 || side > 256 || palette.length < side * side * 3) {
      throw new RangeError('Expected an RGB palette for a square atlas of up to 256 tiles per side.')
    }
  }

  private vertex(point: Point3, normal: Point3, tile: number, shade: number) {
    this.positions.push(...point)
    this.normals.push(...normal)
    this.tiles.push(tile)
    this.shades.push(Math.round(shade * 255))
    for (let i = 0; i < 3; i++) this.colors.push(Math.round(this.palette[tile * 3 + i] * shade))
  }

  /** Append a merged face with a brightness from zero to one. */
  quad({ points, normal, tile, indices }: VoxelQuad, shade: number) {
    if (!Number.isInteger(tile) || tile < 0 || tile >= this.side * this.side || !(shade >= 0 && shade <= 1)) {
      throw new RangeError('Expected an atlas tile and a shade in [0, 1].')
    }
    const base = this.tiles.length
    for (const point of points) this.vertex(point, normal, tile, shade)
    for (const index of indices) this.indices.push(base + index)
  }

  /** Translate local detail, reading the top-down atlas tile from the UV and the shade from the first color byte. */
  surface(shape: Detail, at: Point3) {
    const base = this.tiles.length
    const { positions, normals, uv, colors, indices } = shape
    const count = positions.length / 3
    if (normals.length !== positions.length || colors.length !== positions.length || uv.length !== count * 2 ||
        indices.length % 3 || indices.some(index => index >= count) || !uv.every(n => n >= 0 && n <= 1)) {
      throw new RangeError('Expected complete indexed triangles with normalized atlas coordinates.')
    }
    for (let i = 0; i < count; i++) {
      const p = i * 3
      const u = Math.min(this.side - 1, Math.floor(uv[i * 2] * this.side))
      const v = Math.min(this.side - 1, Math.floor((1 - uv[i * 2 + 1]) * this.side))
      this.vertex([at[0] + positions[p], at[1] + positions[p + 1], at[2] + positions[p + 2]],
        [normals[p], normals[p + 1], normals[p + 2]], v * this.side + u, colors[p] / 255)
    }
    for (const index of indices) this.indices.push(base + index)
  }

  /** Every call owns six separate buffers that may be transferred or modified independently. */
  pack(): AtlasMesh {
    return {
      positions: new Float32Array(this.positions), normals: new Int8Array(this.normals),
      colors: new Uint8Array(this.colors), tiles: new Uint16Array(this.tiles),
      shades: new Uint8Array(this.shades), indices: new Uint32Array(this.indices),
    }
  }
}
