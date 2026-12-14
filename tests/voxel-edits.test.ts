import { expect, test } from 'vitest'
import { VoxelEdits } from '../src/voxel/edits.js'

type Point = [number, number, number]
const points: Point[] = [[0, 0, 0], [-1, 0, 0], [-2, 0, 0], [0, 0, -1], [0, -1, 0], [-1, -1, 0]]
const decode = (address: number) => points[address]

test('invalidate only edge neighbours and send one layer without diagonal cells', () => {
  const world = new VoxelEdits(4, decode)
  for (let i = 1; i < points.length; i++) world.set(i, 10 + i)
  expect(world.set(0, 6)).toEqual(['0,0,0', '-1,0,0', '0,-1,0', '0,0,-1'])
  expect(world.set(0, 6)).toEqual([])
  const centre = world.get('0,0,0')!
  expect(world.payload(centre)).toEqual(Float64Array.of(0, 6, 1, 11, 4, 14, 3, 13))
  expect(world.set(0)).toEqual(['0,0,0', '-1,0,0', '0,-1,0', '0,0,-1'])
  expect(world.get('0,0,0')).toBeUndefined()
  expect([...world.keys()]).toHaveLength(4)
})

test('mask, replace and restore generated rows while keeping the source immutable', () => {
  const inside = { coord: [0, 0, 0] as Point, entry: [0, 12] as const }
  const outside = { coord: [-1, 0, 0] as Point, entry: [1, 3] as const }
  const world = new VoxelEdits(4, decode, {
    tiles: [inside, outside],
    read: tile => tile.entry[1],
    entries: (tile, axis, edge) => {
      if (tile === outside) expect([axis, edge]).toEqual([0, -1])
      return [tile.entry]
    },
  })
  const data = () => [...world.payload(world.get('0,0,0')!)]
  expect(data()).toEqual([0, 12, 1, 3])
  expect(world.set(0, 12)).toEqual([])
  world.set(0, 9)
  expect(data()).toEqual([0, 9, 1, 3])
  world.set(0, 0)
  world.set(1, 7)
  expect(data()).toEqual([1, 7])
  world.set(1, 3)
  world.set(0, 12)
  expect(data()).toEqual([0, 12, 1, 3])
  expect(inside.entry[1]).toBe(12)
})

test('unit tiles touch both sides, preserving large addresses in the worker payload', () => {
  const high = 2 ** 35
  const tiles = new VoxelEdits(1, i => [i - high, 0, 0])
  tiles.set(high - 1, 1)
  tiles.set(high + 1, 2)
  expect(tiles.set(high, 3)).toEqual(['0,0,0', '-1,0,0', '1,0,0'])
  expect([...tiles.payload(tiles.get('0,0,0')!)]).toEqual([high, 3, high - 1, 1, high + 1, 2])
  expect(() => new VoxelEdits(0, decode)).toThrow(RangeError)
  expect(() => tiles.set(2 ** 54, 1)).toThrow(RangeError)
  expect(() => tiles.set(high, -1)).toThrow(RangeError)
})
