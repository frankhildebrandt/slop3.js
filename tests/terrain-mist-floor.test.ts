import { expect, test } from 'vitest'
import { MistFloor } from '../src/terrain/mist-floor.js'

const options = {
  minY: -16, maxY: 64, scan: 8, ground: () => 1,
  canopy: (id: number) => id === 2,
  solid: (id: number) => id === 1 || id === 2,
  liquid: (id: number) => id === 3,
}

test('separates ground from roof and skips expensive reads for exposed cells', () => {
  let reads = 0
  const world = { contains: () => true, voxelAt: (x: number) => { reads++; return x ? 1 : 2 } }
  const floor = new MistFloor(2, options)
  floor.write(0, world, 1, 0, 0)
  expect(reads).toBe(0)
  floor.write(1, world, 0, 0, 5)
  floor.write(2, world, 1, 0, 5)
  expect([...floor.data]).toEqual([0,0,0,0, 1,0,0,0, 64,0,0,0, 64,0,0,0])
})

test('resolves shelter under live trees, rejects liquids and respects the scan depth', () => {
  const world = {
    contains: () => true,
    voxelAt: (x: number, y: number) => y >= 5 ? 2 : y === 2 ? x ? 3 : 1 : 0,
  }
  const floor = new MistFloor(2, options)
  floor.write(0, world, 0, 0, 8, true)
  floor.write(1, world, 1, 0, 8, true)
  floor.write(2, world, 0, 0, 8, false, true)
  floor.write(3, world, 0, 0, 12, true)
  expect([...floor.data]).toEqual([3,1,0,0, 3,0,0,0, 3,0,0,0, 64,0,0,0])
  floor.write(0, world, 0, 0, 1, true)
  expect(floor.data[1]).toBe(.25)
  floor.write(0, world, 0, 0, 1)
  expect(floor.data[1]).toBe(0)
})

test('distinguishes unloaded cells from outside positions', () => {
  const world = { contains: (x: number) => x > 0, voxelAt: () => 0 }
  const floor = new MistFloor(1, { ...options, ground: () => undefined })
  floor.write(0, world, 0, 0, -4, true)
  expect([...floor.data]).toEqual([-4,0,0,0])
  floor.write(0, world, 1, 0, -4, true)
  expect(floor.data[0]).toBe(64)
})
