import { expect, test } from 'vitest'
import { TileOrder } from '../src/render/tile-order.js'

test('prioritize the eye and retain row order on ties, with negative offsets and clipped edges', () => {
  const order = new TileOrder()
  const tiles = ['NW', 'N', 'NE', 'W', 'C', 'E']
  const bounds = { x: -1, z: -1, width: 3 }
  expect(order.arrange(tiles, bounds)).toEqual(['C', 'N', 'W', 'E', 'NW', 'NE'])
  expect(order.arrange(tiles, bounds, 2, 0)).toEqual(['C', 'E', 'N', 'W', 'NE', 'NW'])
  expect(tiles[0]).toBe('NW')
})

test('reuse only the index order and reject an invalid window', () => {
  const order = new TileOrder(), area = { x: -1, z: 0, width: 2 }
  expect(order.arrange([2, 1], area)).toEqual([1, 2])
  expect(order.arrange([4, 3], area)).toEqual([3, 4])
  expect(order.arrange([1, 2], { ...area, x: 0 })).toEqual([1, 2])
  expect(order.arrange([], area)).toEqual([])
  expect(() => order.arrange([1], { ...area, width: 0 })).toThrow(RangeError)
  expect(() => order.arrange([1], area, Infinity)).toThrow(RangeError)
})
