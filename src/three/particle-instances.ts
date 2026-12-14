import { DynamicDrawUsage, Object3D, type Color, type InstancedMesh } from 'three'
import type { Point3 } from '../frustum.js'

export interface ParticleInstance {
  position: Point3
  axis: Point3
  age: number
  lifetime: number
  size: number
  color: Color
}

interface Options { spinOffset?: number, shrinkRate?: number }

/** Write live particles into a caller-owned instanced mesh. Configure before its first render. */
export class ParticleInstances {
  private readonly transform = new Object3D()
  private readonly spinOffset
  private readonly shrinkRate

  constructor(private readonly mesh: InstancedMesh, { spinOffset = 0, shrinkRate = 0 }: Options = {}) {
    if (!Number.isFinite(spinOffset) || !Number.isFinite(shrinkRate) || shrinkRate < 0) {
      throw new RangeError('Expected finite spin offset and nonnegative shrink rate.')
    }
    this.spinOffset = spinOffset
    this.shrinkRate = shrinkRate
    mesh.count = 0
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  }

  /** Axis components are angular speeds in radians per second. A zero shrink rate keeps the size constant. */
  update(items: readonly ParticleInstance[]) {
    const { mesh, transform } = this
    if (items.length > mesh.instanceMatrix.count) throw new RangeError('Particle count exceeds mesh capacity.')
    for (let i = 0; i < items.length; i++) {
      const { position, axis, age, size, lifetime, color } = items[i]
      const spin = age + this.spinOffset
      transform.position.set(...position)
      transform.rotation.set(axis[0] * spin, axis[1] * spin, axis[2] * spin)
      const scale = this.shrinkRate ? Math.min(1, Math.max(0, (lifetime - age) * this.shrinkRate)) : 1
      transform.scale.setScalar(size * scale)
      transform.updateMatrix()
      mesh.setMatrixAt(i, transform.matrix)
      mesh.setColorAt(i, color)
    }
    mesh.count = items.length
    mesh.boundingBox = mesh.boundingSphere = null
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
}
