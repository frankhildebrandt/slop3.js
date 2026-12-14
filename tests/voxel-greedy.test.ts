import { expect, test } from 'vitest'
import { GreedyFaces, type VoxelQuad } from '../src/voxel/greedy.js'

test('merge equal faces into maximal row-first rectangles without bridging holes, steps or different tiles', () => {
  const faces = new GreedyFaces(4)
  for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) faces.add([x, y, 0], 2, 1, 0)
  faces.add([0, 2, 0], 2, 1, 0)
  faces.add([2, 2, 0], 2, 1, 1)
  faces.add([2, 2, 1], 2, 1, 0)
  const result: VoxelQuad[] = []
  faces.flush(q => result.push(q))
  faces.flush(q => result.push(q))
  expect(result.map(f => f.tile)).toEqual([0, 0, 1, 0])
  expect(result[0].points).toEqual([[0, 0, 1], [3, 0, 1], [3, 2, 1], [0, 2, 1]])
  expect(result[0].normal).toEqual([0, 0, 1])
  expect(result[1].points[2]).toEqual([1, 3, 1])
  expect(result[3].points[0]).toEqual([2, 2, 2])
})

test('preserve winding and the entire tile range on all six sides, including the outside plane', () => {
  const mesh = new GreedyFaces(1)
  for (const axis of [0, 1, 2] as const) for (const sign of [-1, 1] as const) {
    mesh.add([0, 0, 0], axis, sign, 2)
    mesh.add([0, 0, 0], axis, sign, 65535)
  }
  const seen: number[] = []
  mesh.flush(({ normal, face, tile, points, indices }) => {
    seen.push(face)
    expect(tile).toBe(65535)
    const axis = Math.floor(face / 2), u = (axis + 1) % 3, v = (axis + 2) % 3
    expect(normal[axis]).toBe(face % 2 ? 1 : -1)
    expect(points.every(p => p[axis] === face % 2)).toBe(true)
    for (const i of [0, 3]) {
      const [a, b, c] = indices.slice(i, i + 3).map(index => points[index])
      expect((b[u] - a[u]) * (c[v] - a[v]) - (c[u] - a[u]) * (b[v] - a[v])).toBe(normal[axis])
    }
  })
  expect(seen).toEqual([0, 1, 2, 3, 4, 5])
})

test('prevent out-of-bounds writes from aliasing another row or face', () => {
  expect(() => new GreedyFaces(1.5)).toThrow(RangeError)
  const faces = new GreedyFaces(4)
  expect(() => faces.add([4, 0, 1], 2, 1, 7)).toThrow(RangeError)
  expect(() => faces.add([1, -1, 2], 1, 1, 5)).toThrow(RangeError)
  expect(() => faces.add([0, 0, 0], 0, 1, -1)).toThrow(RangeError)
  expect(() => faces.add([0, 0, 0], 1, -1, 65536)).toThrow(RangeError)
  faces.flush(() => { throw new Error('invalid face retained') })
})
