import { expect, test } from 'vitest'
import catalog from '../agents.json' with { type: 'json' }
import { demos, runtime } from '../demo/catalog.js'
import { terrain } from '../demo/voxel/mesh.js'
import { colorSection, partition, sectionSize } from '../demo/voxel/partition.js'

test('each public module has exactly one demo', () => {
  const paths = demos.map(demo => 'slop3.js/' + demo.id)
  expect(paths.sort()).toEqual(catalog.modules.map(entry => entry.import).sort())
})

test.each(demos)('$id loads without a canvas or a GPU device', async demo => {
  expect((await demo.load()).default).toBeTypeOf('function')
})

test('device requirements follow the module even in mixed CPU and WebGPU groups', () => {
  const device = (id: string) => runtime(demos.find(demo => demo.id === id)!)
  expect(device('webgpu/uniform-block')).toBe('CPU')
  expect(device('webgpu/texture-bindings')).toBe('WebGPU')
  expect(device('voxel/sections')).toBe('WebGPU')
  expect(device('voxel/surfaces')).toBe('CPU')
})

test('partitioning the island keeps exposed faces and uses section-local coordinates', () => {
  const sections = partition()
  const indices = sections.reduce((sum, section) => sum + section.surface.indices.length, 0)
  expect(indices).toBe(terrain(12, 0, true).mesh.indices.length)
  for (const { x, y, z, surface } of sections) {
    expect([x, y, z].every(n => n % sectionSize === 0)).toBe(true)
    expect(surface.positions.every(n => n >= 0 && n <= sectionSize)).toBe(true)
  }
})

test('section colors distinguish neighbors and leave the terrain mesh intact', () => {
  const section = partition()[0]
  const original = section.surface.colors.slice()
  const colored = colorSection(section)
  expect(colored.surface.positions).toBe(section.surface.positions)
  expect(colored.surface.indices).toBe(section.surface.indices)
  expect(colored.surface.colors).not.toEqual(original)
  expect(section.surface.colors).toEqual(original)
  for (const axis of ['x', 'y', 'z'] as const) {
    const neighbor = colorSection({ ...section, [axis]: section[axis] + sectionSize })
    expect(neighbor.surface.colors).not.toEqual(colored.surface.colors)
  }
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
