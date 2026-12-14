import { expect, test } from 'vitest'
import { terrainMesh } from '../src/terrain/mesh.js'

const flat = { side: 3, rows: 3, step: 2, heights: new Int16Array(9).fill(6) }

test('one coarse tile shares its two diagonal vertices and reports its translated draw bounds', () => {
  const mesh = terrainMesh({ ...flat, offsetY: 1 }, { origin: [-4, 8] })
  expect([...mesh.positions]).toEqual([-4, 7, 8, -4, 7, 12, 0, 7, 8, 0, 7, 12])
  expect([...mesh.indices]).toEqual([0, 1, 2, 2, 1, 3])
  expect([...mesh.vertices]).toEqual([0, -1, 2, -1, -1, -1, 1, -1, 3])
  expect(mesh.regions).toEqual([{ start: 0, end: 6, minX: -4, maxX: 0, minY: 7, maxY: 7, minZ: 8, maxZ: 12 }])
})

test('coarse and fine regions reference both halves of one border without a T-junction', () => {
  const heights = new Int16Array(15)
  heights[6] = 4
  heights[7] = 9
  const mesh = terrainMesh({ side: 5, rows: 3, step: 1, heights }, {
    span: 1, refine: (_a, _b, _c, _d, center) => center > 1,
  })
  expect(mesh.regions.map(r => [r.start, r.end, r.maxY])).toEqual([[0, 24, 9], [24, 39, 9]])
  const middle = mesh.vertices[7]
  expect(middle).toBeGreaterThanOrEqual(0)
  for (const { start, end } of mesh.regions) {
    expect([...mesh.indices.subarray(start, end)].filter(v => v === middle)).toHaveLength(2)
  }
  expect(mesh.positions.length).toBe(12 * 3)
})

test('choose the coarse diagonal closest to the sampled midpoint and omit triangles on the floor', () => {
  const heights = Int16Array.of(9, 0, 1, 0, 5, 0, 1, 0, 1)
  const mesh = terrainMesh({ ...flat, heights }, { floor: 2 })
  expect([...mesh.positions]).toEqual([0, 9, 0, 0, 2, 4, 4, 2, 4, 4, 2, 0])
  expect([...mesh.indices]).toEqual([0, 1, 2, 0, 2, 3])
  const empty = terrainMesh(flat, { floor: 6 })
  expect(empty.indices).toHaveLength(0)
  expect(empty.regions).toHaveLength(0)
  const clipped = terrainMesh({ ...flat, heights }, { floor: 6, refine: () => true })
  expect(clipped.indices).toHaveLength(6)
})

test('fractional origins keep every float32 vertex inside the reported bounds', () => {
  const { positions, regions: [box] } = terrainMesh(flat, { origin: [-.1, .3] })
  for (let i = 0; i < positions.length; i += 3) {
    expect(positions[i]).toBeGreaterThanOrEqual(box.minX)
    expect(positions[i]).toBeLessThanOrEqual(box.maxX)
    expect(positions[i + 2]).toBeGreaterThanOrEqual(box.minZ)
    expect(positions[i + 2]).toBeLessThanOrEqual(box.maxZ)
  }
})

test('reject a partial tile, wrong height count or fractional region before traversing the grid', () => {
  expect(() => terrainMesh({ ...flat, side: 2, heights: new Int16Array(6) })).toThrow(RangeError)
  expect(() => terrainMesh({ ...flat, rows: 5 })).toThrow(RangeError)
  expect(() => terrainMesh({ ...flat, step: NaN })).toThrow(RangeError)
  expect(() => terrainMesh(flat, { span: 1.5 })).toThrow(RangeError)
  expect(() => terrainMesh(flat, { origin: [1e100, 0] })).toThrow(RangeError)
  expect(() => terrainMesh(flat, { floor: -1e99 })).toThrow(RangeError)
})
