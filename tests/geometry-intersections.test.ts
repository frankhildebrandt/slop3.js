import { expect, test } from 'vitest'
import { intersectBox, cylinderEntry } from '../src/geometry/intersections.js'

test('rays respect caps, parallel misses, clipped intervals and inside starts', () => {
  const box = [[0, 0, 0], [1, 1, 1]] as const
  expect(intersectBox([0, .5, .5], [1, 0, 0], [2, 0, 0], box)).toEqual({ distance: 2, axis: 0 })
  expect(intersectBox([0, .5, .5], [1, 0, 0], [2, 0, 0], box, 0, 1)).toBeUndefined()
  expect(intersectBox([0, .5, .5], [1, 0, 0], [2, 0, 0], box, 2.5)).toEqual({ distance: 2.5, axis: -1 })
  const drum = { x: 2, z: 0, low: -1, high: 1, radius: .5 }
  expect(cylinderEntry([0, 0, 0], [1, 0, 0], drum)).toBe(1.5)
  expect(cylinderEntry([2, 3, 0], [0, -1, 0], drum)).toBe(2)
  expect(cylinderEntry([1, 3, 0], [0, -1, 0], drum)).toBeUndefined()
})
