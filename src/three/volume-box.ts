import { Vector2, Vector3, type Object3D } from 'three'

/** Synchronize a centered two-unit cube and live uniforms for a Y-up volume under an identity parent. */
export class VolumeBox {
  readonly center = new Vector3()
  readonly halfSize = new Vector3()
  readonly axis = new Vector2(1, 0)

  place(mesh: Object3D, x: number, z: number, base: number, height: number, halfLength: number, halfWidth: number,
    direction?: { east: number, south: number }) {
    if (!(height > 0 && halfLength > 0 && halfWidth > 0)) throw new RangeError('Expected positive volume dimensions.')
    this.center.set(x, base + height / 2, z)
    this.halfSize.set(halfLength, height / 2, halfWidth)
    this.axis.set(direction?.east ?? 1, direction?.south ?? 0)
    mesh.position.copy(this.center)
    mesh.scale.copy(this.halfSize)
    mesh.rotation.y = direction ? Math.atan2(-direction.south, direction.east) : 0
  }
}
