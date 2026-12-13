import { expect, test } from 'vitest'
import catalog from '../agents.json' with { type: 'json' }
import { demos } from '../demo/catalog.js'
import { terrain } from '../demo/voxel/mesh.js'

test('each public module has exactly one demo', () => {
  const paths = demos.map(demo => 'slop3.js/' + demo.id)
  expect(paths.sort()).toEqual(catalog.modules.map(entry => entry.import).sort())
})

test.each(demos)('$id loads without a canvas or a GPU device', async demo => {
  expect((await demo.load()).default).toBeTypeOf('function')
})

test('culling removes internal faces without changing the island or its extent', () => {
  const full = terrain(9, 0, false)
  const culled = terrain(9, 0, true)
  expect(full.mesh.indices.length).toBe(full.count * 6 * 6)
  expect(culled.count).toBe(full.count)
  expect(culled.mesh.bounds).toEqual(full.mesh.bounds)
  expect(culled.mesh.indices.length).toBeLessThan(full.mesh.indices.length)
  expect(culled.colors).toHaveLength(culled.mesh.indices.length / 6)
})

test('tree and water controls add blocks but keep mesh coordinates finite', () => {
  const bare = terrain(0, -2, true)
  const forest = terrain(14, -2, true)
  const flooded = terrain(14, 3, true)
  expect(forest.count).toBeGreaterThan(bare.count)
  expect(flooded.count).toBeGreaterThan(forest.count)
  expect(flooded.mesh.positions.every(Number.isFinite)).toBe(true)
})
