import { expect, test } from 'vitest'
import { indexedNormals, positionBounds } from '../src/geometry.js'

test('bounds include every packed position and respect the input view', () => {
  const points = new Float32Array([100, 2, 3, 4, 14.75, 18.5, -.75, 8, 9, 5, -100])
  expect(positionBounds(points.subarray(1, -1))).toEqual([[2, 3, -.75], [14.75, 18.5, 5]])
})

test('a single point yields two independent corners', () => {
  const point = new Float32Array([-1, -2, -3])
  const [min, max] = positionBounds(point)
  expect(min).toEqual([-1, -2, -3])
  expect(max).toEqual(min)
  expect(max).not.toBe(min)
})

test('empty or incomplete positions have no bounds', () => {
  expect(() => positionBounds(new Float32Array(0))).toThrow(RangeError)
  expect(() => positionBounds(new Float32Array(4))).toThrow(RangeError)
})

test('shared vertices weight face normals by area before normalizing', () => {
  const points = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 2])
  const shared = [0, 2 / Math.sqrt(5), 1 / Math.sqrt(5)]
  const expected = new Float32Array([...shared, ...shared, 0, 0, 1, 0, 1, 0])
  const indices = new Uint16Array([0, 1, 2, 0, 3, 1])
  expect(indexedNormals(points, indices)).toEqual(expected)
  expect(indexedNormals(points, new Uint32Array(indices))).toEqual(expected)
})

test('degenerate triangles contribute nothing and isolated vertices keep zero normals', () => {
  const points = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 3, 0, 0, 1, 2, 3])
  const indices = new Uint32Array([0, 2, 1, 0, 1, 3, 3, 3, 3])
  expect(indexedNormals(points, indices)).toEqual(new Float32Array([0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, 0, 0, 0, 0]))
  expect(indexedNormals(points, new Uint16Array(0))).toEqual(new Float32Array(points.length))
})

test('incomplete triangles and missing vertices are rejected', () => {
  const positions = new Float32Array(9)
  expect(() => indexedNormals(positions.subarray(1), new Uint16Array(0))).toThrow(/positions/)
  expect(() => indexedNormals(positions, new Uint16Array([0, 1]))).toThrow(/indices/)
  expect(() => indexedNormals(positions, new Uint32Array([0, 1, 3]))).toThrow(/index/)
})
