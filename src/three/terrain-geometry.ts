import { BufferAttribute, type BufferGeometry } from 'three'
import type { SurfaceMesh } from '../voxel/surfaces.js'
import { SurfaceGeometry } from './surface-geometry.js'

export interface TerrainSurface extends SurfaceMesh {
  skylight?: Uint8Array
}

export interface WaterSurface extends TerrainSurface {
  depth: Float32Array
  flow: Float32Array
  swell: Uint8Array
}

/** Share the packed surface arrays and expose lighting as a normalized vertex attribute. */
export class TerrainGeometry extends SurfaceGeometry {
  constructor(surface?: TerrainSurface | WaterSurface) {
    super(surface)
    if (!surface) return
    const count = surface.positions.length / 3
    if (surface.skylight) {
      if (surface.skylight.length !== count) throw new RangeError('Expected one skylight byte per vertex.')
      this.setAttribute('skylight', new BufferAttribute(surface.skylight, 1, true))
    }
    if ('depth' in surface) {
      if (surface.depth.length !== count || surface.flow.length !== count * 3 || surface.swell.length !== count) {
        throw new RangeError('Incomplete water attributes.')
      }
      this.setAttribute('waterDepth', new BufferAttribute(surface.depth, 1))
      this.setAttribute('waterFlow', new BufferAttribute(surface.flow, 3))
      this.setAttribute('waterSwell', new BufferAttribute(surface.swell, 1, true))
    }
  }
}

/** Select this layout with GeometryViews to share float arrays and interleave decoded attributes. */
export function terrainLayout(source: BufferGeometry) {
  if (!(source instanceof TerrainGeometry)) return
  const water = source.hasAttribute('waterDepth')
  const share = water ? ['position', 'waterDepth', 'waterFlow'] : ['position', 'uv']
  const interleave = water ? ['normal', 'waterSwell'] : ['normal', 'color']
  if (source.hasAttribute('skylight')) interleave.push('skylight')
  return { share, interleave }
}
