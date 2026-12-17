import { intersectBox, cylinderEntry } from 'slop3.js/geometry/intersections'

export function probe(height: number, offset: number) {
  const eye = [0, height, offset] as const
  const forward = [1, 0, 0] as const
  const box = intersectBox(eye, forward, [4, 0, 0], [[0, 0, -1], [1, 2, 1]])
  const drum = cylinderEntry(eye, forward, { x: 2, z: 0, radius: .7, low: 0, high: 1 })
  return Math.min(box?.distance ?? 6, drum ?? 6)
}
