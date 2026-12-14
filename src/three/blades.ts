import { BufferAttribute, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, type Sphere } from 'three'
import { grassStride } from '../terrain/grass.js'

/** Share packed grass rows and copy the local wind envelope. Dispose the geometry when the patch leaves view. */
export function bladeGeometry(rows: Float32Array, segments: number, bounds: Sphere) {
  if (rows.length % grassStride || !Number.isSafeInteger(segments) || segments < 1 ||
      bounds.isEmpty() || !Number.isFinite(bounds.radius) || !bounds.center.toArray().every(Number.isFinite)) {
    throw new RangeError('Expected complete grass rows, positive segment count and a nonempty finite sphere.')
  }
  const geometry = new InstancedBufferGeometry()
  const positions = new Float32Array((segments + 1) * 6), normals = new Float32Array(positions.length)
  const faces: number[] = []
  for (let row = 0; row <= segments; row++) {
    const t = row / segments, width = (1 - t) ** .66
    positions.set([-width, t, 0, width, t, 0], row * 6)
    normals[row * 6 + 2] = normals[row * 6 + 5] = 1
    if (row === segments) continue
    const a = row * 2
    faces.push(a, a + 1, a + 3, a, a + 3, a + 2)
  }
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new BufferAttribute(normals, 3))
  geometry.setIndex(faces)
  const instances = new InstancedInterleavedBuffer(rows, grassStride)
  geometry.setAttribute('grassRoot', new InterleavedBufferAttribute(instances, 3, 0))
  geometry.setAttribute('grassShape', new InterleavedBufferAttribute(instances, 3, 3))
  geometry.setAttribute('grassType', new InterleavedBufferAttribute(instances, 1, 6))
  geometry.instanceCount = rows.length / grassStride
  geometry.boundingSphere = bounds.clone()
  return geometry
}
