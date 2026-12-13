import { Box3, BufferAttribute, BufferGeometry, Sphere, Vector3 } from 'three'
import type { SurfaceMesh } from '../voxel/surfaces.js'

/** Share the packed arrays of an immutable surface and reuse its local bounds. */
export class SurfaceGeometry extends BufferGeometry {
  /** Three.js constructs an empty geometry before copying the attributes in clone(). */
  constructor(surface?: SurfaceMesh) {
    super()
    if (!surface) return
    this.setAttribute('position', new BufferAttribute(surface.positions, 3))
    this.setAttribute('normal', new BufferAttribute(surface.normals, 3))
    this.setAttribute('color', new BufferAttribute(surface.colors, 3, true))
    this.setAttribute('uv', new BufferAttribute(surface.uv, 2))
    this.setIndex(new BufferAttribute(surface.indices, 1))
    const [min, max] = surface.bounds
    this.boundingBox = new Box3(new Vector3(...min), new Vector3(...max))
    this.boundingSphere = this.boundingBox.getBoundingSphere(new Sphere())
  }
}
