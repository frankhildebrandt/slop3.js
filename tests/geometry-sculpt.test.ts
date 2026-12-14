import { expect, test } from 'vitest'
import { surfaceCavity } from '../src/geometry/cavity.js'
import { sculpt } from '../src/geometry/sculpt.js'

const palette = [{ r: 1, g: 0, b: 0 }, { r: 0, g: 0, b: 1 }]
const plate = { points: [0, 0, 0, 1, 0, 0, 0, 1, 0], triangles: [0, 1, 2, 1], tones: [128, 64, 192] }

test('mirroring keeps outward winding, swatches and per-point tint together', () => {
  const flat = sculpt(plate, palette, { scale: [-2, 3, 1], offset: [1, 0, 0] })
  expect(flat.positions).toEqual([1, 0, 0, 1, 3, 0, -1, 0, 0])
  expect(flat.colors).toEqual([0, 0, 1, 0, 0, 1.5, 0, 0, .5])
  expect(flat.normals[2]).toBe(1)
  expect(flat.cavity).toEqual([0, 0, 0])
})

test('append a smooth hinge with area weighting, averaged swatches and signed curvature', () => {
  const out = sculpt(plate, palette)
  const hinge = { points: [...plate.points, 0, 0, 2], triangles: [0, 1, 2, 1, 0, 3, 1, 0] }
  const result = sculpt(hinge, palette, { smooth: true, blendSwatches: true, cavity: surfaceCavity }, out)
  expect(result).toBe(out)
  expect(result.colors.slice(9, 18)).toEqual([.5, 0, .5, .5, 0, .5, 0, 0, 1])
  expect(result.normals[10]).toBeCloseTo(2 / Math.sqrt(5))
  expect(result.normals[11]).toBeCloseTo(1 / Math.sqrt(5))
  expect(result.cavity[3]).toBeGreaterThan(0)
  expect(result.cavity[3]).toEqual(result.cavity[6])
  expect(result.cavity).toHaveLength(9)
})

test('invalid records fail before appending to a shared surface', () => {
  const out = sculpt(plate, palette)
  expect(() => sculpt(plate, [palette[0]], {}, out)).toThrow(RangeError)
  expect(() => sculpt({ ...plate, triangles: [0, -1, 2, 0] }, palette, {}, out)).toThrow(RangeError)
  expect(out.positions).toHaveLength(9)
})
