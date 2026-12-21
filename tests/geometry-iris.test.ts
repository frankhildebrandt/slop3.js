import { expect, test } from 'vitest'
import { cameraStop } from '../examples/geometry-iris.js'
import { iris } from '../src/geometry/iris.js'

const sides = (blades: number) => blades * Math.ceil(96 / blades)

function surface({ points, triangles }: ReturnType<typeof iris>) {
  let area = 0, smallest = Infinity
  for (let i = 0; i < triangles.length; i += 4) {
    const a = 3 * triangles[i], b = 3 * triangles[i + 1], c = 3 * triangles[i + 2]
    const cross = (points[b] - points[a]) * (points[c + 1] - points[a + 1])
      - (points[c] - points[a]) * (points[b + 1] - points[a + 1])
    smallest = Math.min(smallest, cross)
    area += cross * .5
  }
  expect(smallest).toBeGreaterThan(0)
  return area
}

test('closed fan covers the rim, all blades face +Z and the open stop is empty', () => {
  for (const n of [3, 5, 9, 24, 64]) {
    const count = sides(n)
    const disk = count * .5 * 9 * Math.sin(2 * Math.PI / count)
    for (const t of [0, 1e-8, .03, .4, .94, 1 - 1e-8]) {
      const mesh = iris(n, 3, t)
      expect(surface(mesh)).toBeCloseTo(disk * (1 - t * t), 9)
      expect(mesh.points.every((v, i) => i % 3 !== 2 || v === 0)).toBe(true)
      const palette = new Set(mesh.triangles.filter((_, i) => i % 4 === 3))
      expect([...palette]).toEqual(Array.from({ length: n }, (_, i) => i))
    }
    expect(iris(n, 3, 1)).toEqual({ points: [], triangles: [] })
  }
})

test('interior edges cancel in opposite pairs, including the wrap to blade zero', () => {
  const count = sides(7)
  for (const opening of [0, .35]) {
    const { points, triangles } = iris(7, 1, opening)
    const ends = new Map<number, number>()
    const paired = new Set<number>()
    const edge = (a: number, b: number) => {
      const stride = points.length / 3, key = a * stride + b, reverse = b * stride + a
      if (paired.has(key)) throw new Error('Duplicate directed edge')
      paired.add(key)
      if (!ends.delete(reverse)) ends.set(key, a)
    }
    for (let i = 0; i < triangles.length; i += 4) {
      const a = triangles[i], b = triangles[i + 1], c = triangles[i + 2]
      edge(a, b)
      edge(b, c)
      edge(c, a)
    }
    const radii = [...ends.values()].map(i => Math.hypot(points[3 * i], points[3 * i + 1]))
    expect(radii.filter(r => Math.abs(r - 1) < 1e-12)).toHaveLength(count)
    expect(radii.filter(r => Math.abs(r - opening) < 1e-12)).toHaveLength(opening ? count : 0)
    expect(radii).toHaveLength(count * (opening ? 2 : 1))
  }
})

test('partial openings reuse topology and keep the rim fixed as the seams pivot', () => {
  const n = 8, stride = sides(n) * 3
  const a = iris(n, 1, .2), b = iris(n, 1, .8)
  expect(b.points).toHaveLength(a.points.length)
  expect(b.triangles).toEqual(a.triangles)
  expect(a.points.slice(-stride)).toEqual(b.points.slice(-stride))
  expect(Math.atan2(a.points[1], a.points[0])).toBeLessThan(Math.atan2(b.points[1], b.points[0]) - .3)
  for (const { points } of [a, b]) {
    const x = points[0], y = points[1], centerX = (x + 1) / 2, centerY = y / 2
    const h = Math.sqrt(1.4 ** 2 / ((1 - x) ** 2 + y * y) - .25)
    const cx = centerX + h * y, cy = centerY + h * (1 - x)
    for (let i = 0; i < points.length; i += stride) {
      expect(Math.hypot(points[i] - cx, points[i + 1] - cy)).toBeCloseTo(1.4, 10)
    }
  }
})

test('the example uses clear area for exposure', () => {
  const full = surface(cameraStop(0))
  expect(surface(cameraStop(.25))).toBeCloseTo(.75 * full, 10)
  expect(surface(cameraStop(.81))).toBeCloseTo(.19 * full, 10)
})

test('invalid inputs throw, including in the fully open pose', () => {
  for (const n of [2, 4.5, 65, NaN, Infinity]) expect(() => iris(n, 1, 1)).toThrow(RangeError)
  for (const r of [0, -1, NaN, Infinity]) expect(() => iris(8, r, 1)).toThrow(RangeError)
  for (const t of [-1, 1.1, NaN, Infinity]) expect(() => iris(8, 1, t)).toThrow(RangeError)
})
