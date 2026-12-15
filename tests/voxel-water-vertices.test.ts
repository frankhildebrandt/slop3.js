import { expect, test } from 'vitest'
import { WaterVertices } from '../src/voxel/water-vertices.js'

const settings = {
  size: 2, maxDepth: 5, height: (id: number) => id === 1 || id === 3 ? 1 : id === 2 ? .5 : 0,
  falling: 3, minY: -20,
}

test('shares corners, samples each cell once and normalizes flow over wet pairs', () => {
  let reads = 0
  const surface = new WaterVertices((x, y, z) => {
    reads++
    if (y !== 0) return 0
    return x ? 2 : z ? 3 : 1
  }, settings)
  const nw = surface.at(1, 0, 1)
  expect(nw).toEqual({ height: .75, depth: .75, flow: [1, 0, .25] })
  expect(surface.at(1, 0, 1)).toBe(nw)
  expect(reads).toBe(8)
  expect(surface.at(1, -1, 1)).toEqual({ height: 0, depth: 0, flow: [0,0,0] })
})

test('uses the lower optics at a spill and counts submerged objects up to the optical limit', () => {
  const surface = new WaterVertices((x, y) => y === 0 ? (x ? 0 : 1) : y === -1 ? 3 : 4, {
    ...settings, corner: () => 0, flooded: id => id === 4,
  })
  expect(surface.at(1, 0, 1)).toEqual({ height: 0, depth: 5, flow: [0,0,1] })
  expect(surface.at(1, -1, 1).height).toBe(1)
  expect(surface.at(0, -2, 0).depth).toBe(0)
})

test('limits spill chains to the signed volume and rejects unbounded scans', () => {
  expect(() => new WaterVertices(() => 0, { ...settings, maxDepth: Infinity })).toThrow(RangeError)
  const surface = new WaterVertices((_, y) => y < -20 ? 0 : 2, { ...settings, corner: () => 0 })
  expect(surface.at(0, 1, 0).depth).toBe(.5)
})
