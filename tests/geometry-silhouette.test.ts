import { expect, test } from 'vitest'
import { silhouetteSections } from '../src/geometry/silhouette.js'

test('bridge sparse bands independently per axis, keep the center and skip empty heights', () => {
  const rows = silhouetteSections([1, 5], (bottom, top) => {
    if (bottom > 3) return
    return top >= 1.5
      ? { min: { x: -4, z: 2 }, max: { x: 6, z: 8 } }
      : { min: { x: -3, z: 4 }, max: { x: 5, z: 5 } }
  }, { narrow: .1, broad: .5, clearance: .25 })
  expect(rows).toEqual([{ x: 1, y: 1, z: 5, width: 8.5, depth: 6.5 }])
})

test('a missing inner band falls back to the full cross section and invalid windows are rejected', () => {
  const whole = { min: { x: 4, z: -3 }, max: { x: 6, z: 1 } }
  expect(silhouetteSections([0], low => low < -1 ? whole : undefined, { narrow: 1, broad: 2 }))
    .toEqual([{ x: 5, z: -1, y: 0, width: 2, depth: 4 }])
  expect(() => silhouetteSections([0], () => whole, { narrow: 2, broad: 1 })).toThrow(RangeError)
})
