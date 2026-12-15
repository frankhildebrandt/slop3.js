import { Float32BufferAttribute, InstancedBufferGeometry } from 'three'

/** The particle shaders flip their view-space axis. Point sprites keep the usual winding. */
export function spriteQuad(clockwise: boolean) {
  const geometry = new InstancedBufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
  geometry.setIndex(clockwise ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3])
  geometry.instanceCount = 0
  return geometry
}
