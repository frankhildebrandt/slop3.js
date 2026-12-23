import { expect, test } from 'vitest'
import { pencilCase } from '../examples/animation-zipper.js'
import { zipper } from '../src/animation/zipper.js'

const seam = zipper(12, Math.PI, Math.PI / 2)

test('the slider separates the joined length from a quarter circle and its tangent', () => {
  const { slider, point } = seam(.75)
  expect(slider).toBe(3)
  expect(point(0)).toEqual({ along: 0, across: 0, angle: 0 })
  expect(point(slider)).toEqual({ along: slider, across: 0, angle: 0 })
  const edge = point(3 + Math.PI)
  expect(edge.along).toBeCloseTo(5, 12)
  expect(edge.across).toBeCloseTo(2, 12)
  expect(edge.angle).toBeCloseTo(Math.PI / 2, 12)
  expect(point(12).along).toBeCloseTo(5, 12)
  expect(point(12).across).toBeCloseTo(11 - Math.PI, 12)
})

test('the tangent follows a unit of tape through both joins even on a partial opening', () => {
  for (const open of [.1, .6, 1]) {
    const { point, slider } = seam(open)
    const h = 1e-5
    for (const s of [1, 5, 9, 11.6, slider, slider + Math.PI]) {
      if (s < h || s > 12 - h) continue
      const a = point(s - h), b = point(s + h), { angle } = point(s)
      expect((b.along - a.along) / (2 * h)).toBeCloseTo(Math.cos(angle), 5)
      expect((b.across - a.across) / (2 * h)).toBeCloseTo(Math.sin(angle), 5)
    }
  }
})

test('straight and shallow openings retain detail and independent poses can be revisited', () => {
  expect(zipper(20, 1, 0)(1).point(20)).toEqual({ along: 20, across: 0, angle: 0 })
  expect(zipper(1, 1, 1e-10)(1).point(1).across).toBeCloseTo(5e-11, 20)
  const shut = pencilCase(0)
  expect(shut.slider).toBe(440)
  expect(pencilCase(1).teeth.at(-1)!.across).toBeGreaterThan(120)
  expect(shut.teeth.every((p, i) => p.across === 0 && p.along === 8 * i)).toBe(true)
  expect(pencilCase(0)).toEqual(shut)
})

test('invalid layouts, poses and distances fail at the call site', () => {
  for (const args of [[0, 0, 1], [1, 2, 0], [1, -1, 1], [Infinity, 2, 1], [2, 1, -.1], [2, 1, 1.6], [1, 1, NaN]]) {
    expect(() => zipper(args[0], args[1], args[2])).toThrow(RangeError)
  }
  for (const bad of [NaN, -1, 12.1, Infinity]) {
    expect(() => seam(bad)).toThrow(RangeError)
    expect(() => seam(1).point(bad)).toThrow(RangeError)
  }
})
