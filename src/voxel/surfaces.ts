import type { Bounds, Point3 } from '../frustum.js'
import { positionBounds } from '../geometry/position-bounds.js'
import type { CubeFace } from './cube-faces.js'

export { cubeFaces, type CubeFace } from './cube-faces.js'
export const quadUV: readonly (readonly [number, number])[] = [[0, 0], [1, 0], [1, 1], [0, 1]]

/** Square grid of square tiles. The gutter is the padding on each side, in pixels. */
export interface TileAtlas {
  tilesPerSide: number
  tileSize: number
  gutter?: number
}

/** Local indexed triangles ready for VoxelVertices.pack and MeshBatches.upload. */
export interface SurfaceMesh {
  positions: Float32Array<ArrayBuffer>
  normals: Int8Array<ArrayBuffer>
  colors: Uint8Array<ArrayBuffer>
  uv: Float32Array<ArrayBuffer>
  indices: Uint32Array<ArrayBuffer>
  bounds: ReturnType<typeof positionBounds>
}

/** Append local faces or write custom attributes directly into the parallel arrays. */
export class SurfaceBuffer {
  readonly positions: number[] = []
  readonly normals: number[] = []
  readonly colors: number[] = []
  readonly uv: number[] = []
  readonly indices: number[] = []
  private readonly tilesPerSide: number
  private readonly tileSize: number
  private readonly gutter: number
  private readonly stride: number
  private readonly size: number

  constructor(private readonly faces: readonly CubeFace[],
    { tilesPerSide, tileSize, gutter = 0 }: TileAtlas = { tilesPerSide: 1, tileSize: 1 }) {
    if (!Number.isSafeInteger(tilesPerSide) || tilesPerSide < 1 || !Number.isSafeInteger(tileSize) || tileSize < 1 ||
      !Number.isSafeInteger(gutter) || gutter < 0) throw new RangeError('Invalid tile atlas dimensions.')
    this.tilesPerSide = tilesPerSide
    this.tileSize = tileSize
    this.gutter = gutter
    this.stride = tileSize + 2 * gutter
    this.size = tilesPerSide * this.stride
  }

  /** Snapshot the arrays into independent buffers. Empty surfaces have no mesh. */
  pack(): SurfaceMesh | undefined {
    if (!this.indices.length) return
    const positions = new Float32Array(this.positions)
    if (this.indices.length % 3 || this.normals.length !== positions.length || this.colors.length !== positions.length ||
      this.uv.length * 3 !== positions.length * 2) throw new RangeError('Incomplete triangles or vertex attributes.')
    return {
      positions, normals: new Int8Array(this.normals), colors: new Uint8Array(this.colors),
      uv: new Float32Array(this.uv), indices: new Uint32Array(this.indices), bounds: positionBounds(positions),
    }
  }

  /** Translate a box and append the faces for which tileFor returns a tile index. */
  cuboid(x: number, y: number, z: number, [min, max]: Bounds, tileFor: (normal: Point3) => number | undefined) {
    for (const face of this.faces) {
      const tile = tileFor(face.normal)
      if (tile === undefined) continue
      this.face([x, y, z], face.vertices.map(([vx, vy, vz]) =>
        [(vx ? max : min)[0], (vy ? max : min)[1], (vz ? max : min)[2]]), face.normal, tile, face.shade)
    }
  }

  /** Append a triangle or quad with tile-local UVs, signed byte normals and brightness in [0, 1]. */
  face([x, y, z]: Point3, vertices: readonly Point3[], normal: Point3, tile: number, brightness = 1,
    uv: readonly (readonly number[])[] = quadUV) {
    const { tilesPerSide, tileSize, gutter } = this
    if (!Number.isInteger(tile) || tile < 0 || tile >= tilesPerSide * tilesPerSide) throw new RangeError('Invalid tile index.')
    if (!(brightness >= 0 && brightness <= 1)) throw new RangeError('Expected brightness in [0, 1].')
    if (vertices.length !== 3 && vertices.length !== 4) throw new RangeError('Expected a triangle or quad.')
    if (uv !== quadUV) {
      for (let i = 0; i < vertices.length; i++) {
        if (uv[i]?.length !== 2) throw new RangeError('Expected a UV pair per vertex.')
      }
    }
    const u = tile % tilesPerSide * this.stride + gutter
    const v = Math.floor(tile / tilesPerSide) * this.stride + gutter
    const first = this.positions.length / 3
    const shade = Math.round(brightness * 255)
    for (const [corner, [vx, vy, vz]] of vertices.entries()) {
      this.positions.push(x + vx, y + vy, z + vz)
      this.normals.push(...normal)
      this.colors.push(shade, shade, shade)
      this.uv.push((u + uv[corner][0] * tileSize) / this.size, 1 - (v + (1 - uv[corner][1]) * tileSize) / this.size)
    }
    this.indices.push(first, first + 1, first + 2)
    if (vertices.length === 4) this.indices.push(first, first + 2, first + 3)
  }
}
