import { InstancedBufferAttribute, type InstancedBufferGeometry } from 'three'
import { spriteQuad } from './sprite-quad.js'

/** Share packed XYZ offsets, or seed a fixed capacity by scalar index. Set instanceCount before drawing. */
export function particleQuads(offsets: Float32Array): InstancedBufferGeometry
export function particleQuads(count: number, seed: (index: number) => number): InstancedBufferGeometry
export function particleQuads(source: number | Float32Array, seed?: (index: number) => number) {
  if (typeof source === 'number') {
    if (!Number.isSafeInteger(source) || source < 0 || !seed) throw new RangeError('Expected a capacity and seed function.')
    source = new Float32Array(source * 3)
    for (let i = 0; i < source.length; i++) source[i] = seed(i)
  }
  if (source.length % 3) throw new RangeError('Expected complete XYZ offsets.')
  const geometry = spriteQuad(true)
  geometry.setAttribute('offset', new InstancedBufferAttribute(source, 3))
  return geometry
}
