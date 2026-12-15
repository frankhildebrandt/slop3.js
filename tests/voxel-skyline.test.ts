import { expect, test } from 'vitest'
import { skylineLayers, nearLayer } from '../src/voxel/skyline.js'

test('keep the surface band and deep sections around the eye, highest first', () => {
  const data = new Uint16Array(8 * 10).fill(1)
  const sections = [-3, -2, 0, 1, 6, 7, 8, 9]
  expect(skylineLayers(2, 0, data, [], sections, -3, 1)).toEqual({ surface: [9, 8, -2, -3], depth: [7, 6, 1, 0] })
  expect(nearLayer(0, -1, 2, 1)).toBe(true)
  expect(nearLayer(1, -1, 2, 1)).toBe(false)
})

test('a bridge over a gap on any facing edge exposes lower surfaces, but a far edge cannot', () => {
  const data = new Uint16Array(8 * 10).fill(1)
  for (const [i, cell] of [1, 0, 2, 0].entries()) {
    const edge = data.slice()
    const adjacent = Array.from({ length: 4 }, (_, j) => j === i ? { data: edge } : undefined)
    const surface = () => skylineLayers(2, 0, data, adjacent, [2, 9], 100, 0).surface
    edge[4 * 3 + (3 - cell)] = 0
    expect(surface()).toEqual([9])
    edge[4 * 3 + cell] = 0
    expect(surface()).toEqual([9, 2])
  }
})
