import { expect, test } from 'vitest'
import { WindFrame } from '../src/animation/wind-frame.js'
import { buoyancy } from '../src/animation/buoyancy.js'
import { swellSampler } from '../src/webgpu/swell.js'

test('changing the heading preserves both anchored wave fields', () => {
  const frame = new WindFrame(.2)
  const sample = swellSampler()
  const eye = [-500, 345] as const, offshore = [1270, -70] as const
  const state = { phase: [.4, .93] as const, swell: 1.2 }
  const first = frame.sample([1, 0], 0, eye, offshore)
  const next = frame.sample([0, 1], 2, eye, offshore)
  expect(next.direction[0]).toBeCloseTo(Math.cos(.4), 12)
  for (const [point, key] of [[eye, 'windOffset'], [offshore, 'offshoreWindOffset']] as const) {
    const height = (s: typeof first) => sample(point[0], point[1], { ...state, ...s }, s[key]).height
    expect(height(next)).toBeCloseTo(height(first), 11)
  }
  expect(frame.sample([1, 0], 2, eye).offshoreWindOffset).toBeUndefined()
  frame.reset()
  expect(frame.sample([0, 1], 20, eye)).toMatchObject({ direction: [0, 1], windOffset: [0, 0] })
})

test('turn follows the short arc through the wrap and rejects invalid headings', () => {
  const frame = new WindFrame(.1)
  frame.sample([-Math.cos(.08), Math.sin(.08)], 0, [0, 0])
  const next = frame.sample([-Math.cos(.08), -Math.sin(.08)], 1, [0, 0])
  expect(next.direction[1]).toBeCloseTo(-Math.sin(.02), 12)
  expect(() => frame.sample([0, 0], 2, [0, 0])).toThrow(RangeError)
  expect(() => new WindFrame(-1)).toThrow(RangeError)
})

test('mirrored buoyancy slopes are the true partial derivatives of blended height', () => {
  const boat = buoyancy({ crossDirection: [-.6, .8] })
  const state = { phase: [.3, .7], direction: [.8, .6], swell: .85, windOffset: [1, 2], offshoreWindOffset: [5, 8] } as const
  for (const blend of [0, .46, 1]) {
    const water = (x: number, z: number) => boat(x, z, state, { offset: [12, 11], blend })
    const h = .00001
    expect(water(3, 6).x).toBeCloseTo((water(3+h, 6).height - water(3-h, 6).height) / (2*h), 8)
    expect(water(3, 6).z).toBeCloseTo((water(3, 6+h).height - water(3, 6-h).height) / (2*h), 8)
  }
})

test('keeps its previous heading when the caller reuses a vector for input', () => {
  const frame = new WindFrame(.15)
  const heading: [number, number] = [1, 0]
  const previous = frame.sample(heading, 0, [0, 0])
  heading[0] = 0
  heading[1] = 1
  expect(previous.direction).toEqual([1, 0])
  expect(frame.sample(heading, 1, [0, 0]).direction[0]).toBeCloseTo(Math.cos(.15), 12)
})

test('invalid anchors never poison later offsets', () => {
  const frame = new WindFrame(.2)
  frame.sample([1, 0], 0, [0, 0])
  expect(() => frame.sample([0, 1], 1, [NaN, 3])).toThrow(RangeError)
  expect(() => frame.sample([0, 1], 1, [0, 3], [Infinity, 0])).toThrow(RangeError)
  expect(frame.sample([1, 0], 2, [0, 0]).windOffset).toEqual([0, 0])
})
