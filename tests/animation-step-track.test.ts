import { expect, test } from 'vitest'
import { StepTrack, type Footstep } from '../src/animation/step-track.js'

const first = { start: 1, end: 3, to: [4, 2, 0], lift: 1 } as const
const next = { start: 4, end: 5, to: [2, -2, 0], lift: .5 } as const

test('holds the marks, reaches the apex and supports arbitrary seek order', () => {
  const track = new StepTrack([0, 0, 0], [first, next])
  expect(track.poseAt(10)).toEqual({ x: 2, z: -2, yaw: 0, rise: 0 })
  expect(track.poseAt(2)).toEqual({ x: 2, z: 1, yaw: 0, rise: 1 })
  expect(track.poseAt(4.5)).toEqual({ x: 3, z: 0, yaw: 0, rise: .5 })
  for (const t of [3, 3.5, 4]) expect(track.poseAt(t)).toEqual({ x: 4, z: 2, yaw: 0, rise: 0 })
  expect(track.poseAt(-1)).toEqual(track.poseAt(1))
  const dt = 1e-5
  for (const t of [1, 3, 4, 5]) {
    const a = track.poseAt(t - dt), b = track.poseAt(t + dt)
    expect(Math.hypot(a.x - b.x, a.z - b.z, a.rise - b.rise) / dt).toBeLessThan(.001)
  }
})

test('crosses the angle seam by the short route and stays unwrapped through a shared landing', () => {
  const track = new StepTrack([0, 0, Math.PI - .2], [
    { ...first, to: [0, 0, -Math.PI + .2] },
    { ...next, start: 3, to: [2, 0, -Math.PI + .6] },
  ])
  expect(track.poseAt(2).yaw).toBeCloseTo(Math.PI, 10)
  expect(track.poseAt(3).yaw).toBeCloseTo(Math.PI + .2, 10)
  expect(track.poseAt(3).rise).toBe(0)
  expect(track.poseAt(5).yaw).toBeCloseTo(Math.PI + .6, 10)
})

test('snapshots input and allows a planted supporting foot with no steps', () => {
  const origin: [number, number, number] = [1, 0, 0]
  const to: [number, number, number] = [2, 1, 0]
  const track = new StepTrack(origin, [{ ...first, to }])
  const fixed = new StepTrack(origin, [])
  origin[0] = to[0] = 50
  expect(track.poseAt(0).x).toBe(1)
  expect(track.poseAt(9).x).toBe(2)
  expect(fixed.poseAt(4)).toEqual({ x: 1, z: 0, yaw: 0, rise: 0 })
})

test('rejects invalid timings, lifts and coordinates', () => {
  const cases: Footstep[][] = [
    [first, { ...next, start: 2 }], [next, first], [{ ...first, end: 1 }],
    [{ ...first, start: NaN }], [{ ...first, end: Infinity }], [{ ...first, lift: -1 }],
    [{ ...first, lift: NaN }], [{ ...first, to: [1, Infinity, 0] }],
  ]
  for (const steps of cases) expect(() => new StepTrack([0, 0, 0], steps)).toThrow(RangeError)
  expect(() => new StepTrack([0, 0, NaN], [])).toThrow(RangeError)
  expect(() => new StepTrack([0, 0, 0], []).poseAt(NaN)).toThrow(RangeError)
})
