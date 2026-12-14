import { expect, test } from 'vitest'
import { groveBatches, treeStride } from '../src/terrain/grove.js'

const grid = { minX: -5, minZ: 1, regionSize: 4 }

test('batch by region and model in discovery order, preserving the lean of every tree', () => {
  const sites = [
    { x: -5, z: 1, kind: 'palm' }, { x: -1, z: 1, kind: 'palm' },
    { x: -4, z: 1, kind: 'fir' }, { x: -2, z: 4, kind: 'palm' },
    { x: -5, z: 0, kind: 'palm' },
  ]
  const batches = groveBatches(sites, grid, tree => tree.kind,
    tree => [tree.x, 5, tree.z, 12, .75, .5, 1, -2])
  expect(batches.map(b => b.first)).toEqual([sites[0], sites[1], sites[2], sites[4]])
  expect(batches[0].instances).toEqual(Float32Array.of(-5, 5, 1, 12, .75, .5, 1, -2, -2, 5, 4, 12, .75, .5, 1, -2))
  expect(treeStride).toBe(8)
  const moved = structuredClone(batches, { transfer: batches.map(b => b.instances.buffer) })
  expect(moved.map(b => b.instances.length)).toEqual([16, 8, 8, 8])
  expect(batches.every(b => b.instances.length === 0)).toBe(true)
})

test('reject empty regions and invalid transforms instead of creating unbounded instance buffers', () => {
  expect(() => groveBatches([], { ...grid, regionSize: 0 }, String,
    () => [0, 0, 0, 1, 1, 1, 0, 0])).toThrow(RangeError)
  for (const height of [0, -1, NaN, Infinity]) {
    expect(() => groveBatches(['a'], grid, String, () => [0, 0, 0, height, 1, 1, 0, 0])).toThrow(RangeError)
  }
})
