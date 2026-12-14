import { DataTexture, LinearFilter, RedFormat } from 'three'
import type { CoverageMask } from '../voxel/coverage.js'

/** Keep stable uniform slots for an exact mask, its filtered edge and an optional subset of the covered cells. */
export class CoverageTextures {
  readonly mask = { value: null as DataTexture | null }
  readonly edge = { value: null as DataTexture | null }
  readonly subset = { value: null as DataTexture | null }
  private grid?: CoverageMask
  private extra?: Uint8Array<ArrayBuffer>
  private changed = false

  /** Update this grid only through the adapter while it is bound. */
  bind(grid: CoverageMask, includeSubset = false) {
    this.dispose()
    if (!grid.mask.length) return
    this.grid = grid
    const texture = (data: Uint8Array<ArrayBuffer>) => new DataTexture(data, grid.width, grid.rows, RedFormat)
    this.mask.value = texture(grid.mask)
    this.edge.value = texture(grid.edge)
    this.edge.value.minFilter = this.edge.value.magFilter = LinearFilter
    if (includeSubset) {
      this.extra = grid.mask.slice()
      this.subset.value = texture(this.extra)
      this.changed = true
    }
  }

  /** Return whether primary coverage changed. Subset changes alone never invalidate geometry. */
  set(x: number, z: number, covered: boolean, include = covered) {
    const grid = this.grid
    if (!grid || !Number.isInteger(x) || !Number.isInteger(z) || x < 0 || x >= grid.width || z < 0 || z >= grid.rows) return false
    if (this.extra) {
      const i = z * grid.width + x
      const value = covered && include ? 255 : 0
      if (this.extra[i] !== value) {
        this.extra[i] = value
        this.changed = true
      }
    }
    return grid.set(x, z, covered)
  }

  /** Mark changed textures for upload. Return whether the primary pair was refreshed. */
  update() {
    if (this.changed && this.subset.value) {
      this.subset.value.needsUpdate = true
      this.changed = false
    }
    if (!this.mask.value || !this.edge.value || !this.grid) return false
    if (!this.grid.update() && this.mask.value.version > 0) return false
    this.mask.value.needsUpdate = this.edge.value.needsUpdate = true
    return true
  }

  dispose() {
    this.mask.value?.dispose()
    this.edge.value?.dispose()
    this.subset.value?.dispose()
    this.mask.value = this.edge.value = this.subset.value = null
    this.grid = this.extra = undefined
    this.changed = false
  }
}
