import { expect, test } from 'vitest'
import { selfInkingStamp } from '../src/animation/self-inking-stamp.js'
import { librarySlip } from '../examples/animation-self-inking-stamp.js'

test('the inked face reaches each surface flat, with the carrier moving by one stroke', () => {
  const pose = selfInkingStamp(12, 6, 2)
  expect(pose(0)).toEqual({ drop: 1, travel: 0, angle: 0, contact: false })
  expect(pose(.5)).toMatchObject({ drop: 6, travel: 5, contact: false })
  expect(pose(.5).angle).toBeCloseTo(Math.PI / 2, 12)
  expect(pose(1)).toEqual({ drop: 11, travel: 10, angle: Math.PI, contact: true })
})

test('all four corners stay between pad and paper even with little turning clearance', () => {
  for (const [gap, width, thickness] of [[5.01, 4, 3], [60, 42, 8], [9, 2, 7]]) {
    const pose = selfInkingStamp(gap, width, thickness)
    for (let i = 0; i <= 500; i++) {
      const { drop, angle } = pose(i / 500)
      const reach = (Math.abs(Math.cos(angle)) * thickness + Math.sin(angle) * width) / 2
      expect(drop - reach).toBeGreaterThanOrEqual(-1e-10)
      expect(drop + reach).toBeLessThanOrEqual(gap + 1e-10)
    }
  }
})

test('samples play in either direction and a short stroke leaves the slip blank', () => {
  const down = librarySlip(1.7)
  expect(down.contact && down.printed).toBe(true)
  expect(librarySlip(3.2)).toMatchObject({ contact: false, printed: true, angle: 0 })
  expect(librarySlip(1.7, .9)).toMatchObject({ contact: false, printed: false })
  expect(librarySlip(.1)).toMatchObject({ contact: false, printed: false })
  expect(librarySlip(1.7)).toEqual(down)
})

test('rejects invalid dimensions, a blocked turn and presses outside the stroke', () => {
  for (const args of [[5, 4, 3], [10, 0, 3], [10, -2, 2], [Infinity, 2, 3], [8, 4, NaN]]) {
    expect(() => selfInkingStamp(args[0], args[1], args[2])).toThrow(RangeError)
  }
  const pose = selfInkingStamp(5, 3, 1)
  for (const p of [-.1, 1.1, NaN, Infinity]) expect(() => pose(p)).toThrow(RangeError)
})
