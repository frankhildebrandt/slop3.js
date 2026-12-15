import { BufferAttribute, PlaneGeometry } from 'three'

/** Create an XZ unit plane with fully lit, stationary open water. Depth is stored as a negative offset. */
export function oceanPlane(cells: number, depth: number) {
  if (!Number.isSafeInteger(cells) || cells < 1 || !Number.isFinite(depth) || depth < 0) {
    throw new RangeError('Expected a positive cell count and nonnegative depth.')
  }
  const plane = new PlaneGeometry(1, 1, cells, cells).rotateX(-Math.PI / 2)
  const vertices = plane.attributes.position.count
  plane.setAttribute('waterDepth', new BufferAttribute(new Float32Array(vertices).fill(-depth), 1))
  plane.setAttribute('waterFlow', new BufferAttribute(new Float32Array(vertices * 3), 3))
  plane.setAttribute('waterSwell', new BufferAttribute(new Float32Array(vertices).fill(1), 1))
  plane.setAttribute('skylight', new BufferAttribute(new Float32Array(vertices).fill(1), 1))
  return plane
}
