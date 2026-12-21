import { expect, test } from 'vitest'
import { wingSpar } from '../examples/animation-wingbeat.js'
import { wingbeat } from '../src/animation/wingbeat.js'

test('the downstroke is shorter than recovery and the tip follows the root', () => {
  const high = wingbeat(0, 0)
  expect(high.stroke).toBeCloseTo(1.21, 12)
  expect(wingbeat(.065, 1).stroke).toBe(high.stroke)
  expect(wingbeat(0, 1).stroke).toBeLessThan(high.stroke)
  const low = wingbeat(.439, 0).stroke
  expect(low).toBeCloseTo(-.59, 4)
  expect(wingbeat(.5, 0).stroke).toBeGreaterThan(low)
  expect(wingbeat(.439, 1).stroke).toBeGreaterThan(low)
  expect(wingbeat(.504, 1).stroke).toBeCloseTo(low, 12)
})

test('the leading edge changes pitch during recovery and sweeps twice per beat', () => {
  expect(wingbeat(.25, 1).twist).toBeLessThan(wingbeat(.25, 0).twist)
  expect(wingbeat(.75, 1).twist).toBeGreaterThan(wingbeat(.75, 0).twist)
  expect([.1, .3, .6, .9].map(t => Math.sign(wingbeat(t, 0).sweep))).toEqual([1, -1, 1, -1])
})

test('absolute phase permits backward seeks, pauses and a continuous cycle boundary', () => {
  for (const span of [0, .35, 1]) {
    const pose = wingbeat(.125, span)
    for (const t of [5.125, -1.875, .125, 1e6 + .125]) expect(wingbeat(t, span)).toEqual(pose)
    for (const angle of ['stroke', 'twist', 'sweep'] as const) {
      const sample = (t: number) => wingbeat(t, span)[angle]
      const h = 1e-7
      expect((sample(1) - sample(1 - h)) / h).toBeCloseTo((sample(h) - sample(0)) / h, 5)
    }
  }
})

test('strength scales all angles and gives an exactly flat resting pose', () => {
  const pose = wingbeat(.17, .7)
  const half = wingbeat(.17, .7, .5)
  expect(half).toEqual({ stroke: pose.stroke / 2, twist: pose.twist / 2, sweep: pose.sweep / 2 })
  expect(wingbeat(-2, .7, 0)).toEqual({ stroke: 0, twist: 0, sweep: 0 })
})

test('the example preserves spar length and perpendicular unit ribs at every stroke', () => {
  for (const phase of [0, .22, .44, .7]) {
    const joints = wingSpar(phase)
    for (const [i, a] of joints.slice(0, -1).entries()) {
      const b = joints[i + 1]
      const x = b.x - a.x, y = b.y - a.y, z = b.z - a.z
      expect(Math.hypot(x, y, z)).toBeCloseTo(1 / (joints.length - 1), 12)
      expect(Math.hypot(...a.rib)).toBeCloseTo(1, 12)
      expect(a.rib[0] * x + a.rib[1] * y + a.rib[2] * z).toBeCloseTo(0, 12)
    }
  }
})

test('rejects invalid phases and fractions even for a resting wing', () => {
  for (const n of [NaN, Infinity, -Infinity]) expect(() => wingbeat(n, 1, 0)).toThrow(RangeError)
  for (const n of [NaN, Infinity, -Infinity, -.01, 1.01]) {
    expect(() => wingbeat(0, n, 0)).toThrow(RangeError)
    expect(() => wingbeat(0, 1, n)).toThrow(RangeError)
  }
})
