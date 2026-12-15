import type { CubeFace, SurfaceBuffer } from './surfaces.js'
import { tileStride, type TileAtlas } from './tile-atlas.js'

export interface BlockTint {
  side: number
  base: number
  variation: ArrayLike<number>
}

export interface BlockShape {
  /** Heights of the upper corners in X + 2 Z order. */
  heights?: ArrayLike<number>
  grain?: 'x' | 'z'
  /** Supply a center height to triangulate an upward face as a fan. */
  center?: number
}

/** Append unit faces in section-local coordinates without allocating intermediate vertex arrays. */
export class BlockFaces {
  private readonly stride: number
  private readonly size: number

  constructor(private readonly atlas: TileAtlas, private readonly tint?: BlockTint) {
    this.atlas = { ...atlas }
    this.stride = tileStride(atlas.tilesPerSide, atlas.tileSize, atlas.gutter ?? 0)
    this.size = this.stride * atlas.tilesPerSide
  }

  append(target: SurfaceBuffer, face: CubeFace, x: number, y: number, z: number, tile: number, shape?: BlockShape) {
    const { tilesPerSide, tileSize, gutter = 0 } = this.atlas
    if (!Number.isInteger(tile) || tile < 0 || tile >= tilesPerSide ** 2) throw new RangeError('Invalid tile index.')
    const u = tile % tilesPerSide * this.stride + gutter
    const v = Math.floor(tile / tilesPerSide) * this.stride + gutter
    const [dx, dy, dz] = face.normal
    const grain = shape?.grain
    const along = grain === 'z' ? !dz : grain === 'x' && !dx
    const { tint } = this
    const first = target.positions.length / 3
    for (let i = 0; i < 4; i++) {
      const [vx, vy, vz] = face.vertices[i]
      const height = vy ? shape?.heights?.[vx + 2 * vz] ?? vy : 0
      target.positions.push(x + vx, y + height, z + vz)
      target.normals.push(dx, dy, dz)
      const brightness = tint ? tint.base + tint.variation[x + vx + (z + vz) * tint.side] : 1
      const light = Math.round(brightness * face.shade * 255)
      target.colors.push(light, light, light)
      let s = i === 1 || i === 2 ? 1 : 0
      let t = i < 2 ? 0 : 1
      if (along) {
        s = dy ? (grain === 'z' ? vx : vz) : vy
        t = grain === 'z' ? vz : vx
      }
      target.uv.push((u + s * tileSize) / this.size, 1 - (v + (1 - t) * tileSize) / this.size)
    }
    if (dy > 0 && shape?.center !== undefined) {
      target.positions.push(x + .5, y + shape.center, z + .5)
      target.normals.push(dx, dy, dz)
      const light = Math.round(face.shade * 255)
      target.colors.push(light, light, light)
      target.uv.push((u + tileSize / 2) / this.size, 1 - (v + tileSize / 2) / this.size)
      for (let i = 0; i < 4; i++) target.indices.push(first + i, first + (i + 1) % 4, first + 4)
      return
    }
    target.indices.push(first, first + 1, first + 2, first, first + 2, first + 3)
  }
}
