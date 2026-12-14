import { expect, test } from 'vitest'
import { edgeHeight, terrainEdges } from '../src/terrain/edges.js'

const grid = { side: 5, rows: 3, step: 2, offsetY: 1, heights: Int16Array.of(
  1, 80, 9, -1, -1,
  50, 10, 60, -1, -1,
  7, 20, 11, -1, -1,
) }
const ids = Int32Array.of(0, -1, 1, -1, -1, -1, -1, -1, -1, -1, 2, -1, 3, -1, -1)

test('sample the rendered edge in both directions and stop at the missing end of the next tile', () => {
  const edges = structuredClone(terrainEdges(grid, ids, 4, -2))
  expect(edgeHeight(edges, 1, 0)).toBe(4)
  expect(edgeHeight(edges, 4, 2)).toBe(11)
  expect(edgeHeight(edges, 6, 0)).toBe(4)
  expect(edgeHeight(edges, 8, 2)).toBe(-2)
  expect(edges.eastWest).toHaveLength(10)
  expect(edges.northSouth).toHaveLength(9)
})

test('reject points off the saved lines and heights that collide with the missing sample', () => {
  const edges = terrainEdges(grid, ids, 4, -2)
  expect(() => edgeHeight(edges, 1, 1)).toThrow(RangeError)
  expect(() => edgeHeight(edges, 4, 5)).toThrow(RangeError)
  expect(() => terrainEdges(grid, ids, 3, -2)).toThrow(RangeError)
  expect(() => terrainEdges(grid, ids, 4, -32768)).toThrow(RangeError)
  expect(() => terrainEdges({ ...grid, offsetY: 32767 }, ids, 4, -2)).toThrow(RangeError)
})
