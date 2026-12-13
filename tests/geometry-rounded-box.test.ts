import { expect, test } from 'vitest'
import { Vector3 } from 'three'
import { roundedBox } from '../src/geometry/rounded-box.js'
import { positionBounds } from '../src/geometry/position-bounds.js'

test('a sharp box uses only the corners of each UV square and six flat normals', () => {
  const { positions, normals, indices, uv } = roundedBox([2, 4, 6], 0)
  expect(positionBounds(positions)).toEqual([[-1, -2, -3], [1, 2, 3]])
  expect(indices).toHaveLength(36)
  expect(positions).toHaveLength(24 * 3)
  for (let face = 0; face < 6; face++) {
    expect([...uv.slice(face * 8, face * 8 + 8)]).toEqual([0, 0, 1, 0, 0, 1, 1, 1])
    expect([...normals.slice(face * 12, face * 12 + 12)].filter(Math.abs)).toHaveLength(4)
  }
})

test.each([.15, 1])('box with radius %s has smooth seams, unit normals and no degenerate triangles', radius => {
  const { positions, normals, indices, uv } = roundedBox([2, 4, 6], radius, 3)
  expect(positionBounds(positions)).toEqual([[-1, -2, -3], [1, 2, 3]])
  expect(uv.length * 3).toBe(positions.length * 2)
  expect(uv.every(n => n >= 0 && n <= 1)).toBe(true)
  const at = (i: number) => new Vector3().fromArray(positions, i * 3)
  const points = new Map<string, Vector3>()
  for (let index = 0; index < positions.length / 3; index++) {
    const p = at(index)
    const n = new Vector3().fromArray(normals, index * 3)
    expect(n.length()).toBeCloseTo(1, 6)
    const inner = new Vector3(1 - radius, 2 - radius, 3 - radius)
    const corner = p.clone().clamp(inner.clone().negate(), inner)
    expect(corner.addScaledVector(n, radius).distanceTo(p)).toBeLessThan(1e-6)
    const key = p.toArray().join()
    if (points.has(key)) expect(points.get(key)!.distanceTo(n)).toBeLessThan(1e-6)
    points.set(key, n)
  }
  expect(points.size).toBeLessThan(positions.length / 3)
  for (let i = 0; i < indices.length; i += 3) {
    const a = at(indices[i]), b = at(indices[i + 1]), c = at(indices[i + 2])
    expect(b.sub(a).cross(c.sub(a)).dot(a)).toBeGreaterThan(0)
  }
})

test('at half the cube size the corners meet in a sphere without a zero-width middle band', () => {
  const { positions, indices } = roundedBox([2, 2, 2], 1, 1)
  expect(indices.length).toBe(6 * 4 * 6)
  for (let i = 0; i < positions.length; i += 3) {
    expect(Math.hypot(positions[i], positions[i + 1], positions[i + 2])).toBeCloseTo(1, 6)
  }
})

test('invalid dimensions, impossible radii and nonintegral or unsafe subdivisions fail early', () => {
  for (const x of [0, -1, NaN, Infinity]) expect(() => roundedBox([x, 1, 1], 0)).toThrow(RangeError)
  for (const radius of [-.1, .51, NaN]) expect(() => roundedBox([2, 1, 3], radius)).toThrow(RangeError)
  for (const count of [0, 1.5, 65]) expect(() => roundedBox([1, 1, 1], .1, count)).toThrow(RangeError)
})
