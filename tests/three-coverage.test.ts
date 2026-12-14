import { expect, test } from 'vitest'
import { LinearFilter, NearestFilter } from 'three'
import { CoverageTextures } from '../src/three/coverage.js'
import { CoverageMask } from '../src/voxel/coverage.js'

test('upload the exact mask and filtered edge together, then update a separate subset without a second flood', () => {
  const grid = new CoverageMask(3, 2)
  const textures = new CoverageTextures()
  textures.bind(grid, true)
  expect(textures.set(1, 1, true)).toBe(true)
  expect(textures.update()).toBe(true)
  const { mask, edge, subset } = textures
  expect(mask.value!.image.data).toBe(grid.mask)
  expect(edge.value!.image.data).toBe(grid.edge)
  expect(mask.value!.magFilter).toBe(NearestFilter)
  expect(edge.value!.magFilter).toBe(LinearFilter)
  expect(subset.value!.image.data![4]).toBe(255)
  const before = [mask.value!.version, edge.value!.version, subset.value!.version]
  expect(textures.set(1, 1, true, false)).toBe(false)
  expect(textures.update()).toBe(false)
  expect(subset.value!.image.data![4]).toBe(0)
  expect([mask.value!.version, edge.value!.version, subset.value!.version]).toEqual([before[0], before[1], before[2] + 1])
  textures.dispose()
})

test('bind a previously flushed mask, preserve slots and reject writes that would wrap into the next row', () => {
  const views = new CoverageTextures()
  const grid = new CoverageMask(2, 2)
  grid.set(0, 1, true)
  grid.update()
  const { mask, edge, subset } = views
  views.bind(grid, true)
  expect(views.update()).toBe(true)
  expect(views.update()).toBe(false)
  expect(views.set(2, 0, false)).toBe(false)
  expect(subset.value!.image.data![2]).toBe(255)
  const released: string[] = []
  for (const slot of [mask, edge, subset]) slot.value!.addEventListener('dispose', () => released.push('disposed'))
  views.bind(new CoverageMask(2, 1))
  expect(released).toHaveLength(3)
  expect(mask.value!.image.height).toBe(1)
  expect(subset.value).toBeNull()
  views.bind(new CoverageMask(0))
  expect([mask.value, edge.value, views.update()]).toEqual([null, null, false])
  views.dispose()
  views.dispose()
})
