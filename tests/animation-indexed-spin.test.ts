import { expect, test } from 'vitest'
import { IndexedSpin, type SpinStop } from '../src/animation/indexed-spin.js'

const first = { start: 1, stop: 3, slot: 2, resume: [4, 5] } as const
const last = { start: 5, stop: 6, slot: 5 }

test('a rigid wheel hits the requested slots, keeps its unwrapped angle and holds the last stop', () => {
  const wheel = new IndexedSpin(8, 2, [first, last], { phase: .2, recoil: 0 })
  expect(wheel.angleAt(-1)).toBeCloseTo(-1.8)
  for (const [t, angle] of [[8, 5 * Math.PI / 4], [3, Math.PI / 2], [6, 5 * Math.PI / 4], [4, Math.PI / 2]]) {
    expect(wheel.angleAt(t) % (2 * Math.PI)).toBeCloseTo(angle, 9)
  }
  expect(wheel.angleAt(6)).toBe(wheel.angleAt(600))
  let previous = -Infinity
  for (let frame = 0; frame < 750; frame++) {
    const angle = wheel.angleAt(frame / 100)
    expect(angle).toBeGreaterThanOrEqual(previous)
    previous = angle
  }
})

test('the spring can be sampled backwards and never leaks into the next cruise', () => {
  const wheel = new IndexedSpin(8, 3, [first], { recoil: .12 })
  const rest = wheel.angleAt(4)
  expect(wheel.angleAt(3)).toBeCloseTo(rest - .12)
  expect(wheel.angleAt(3.1)).toBeGreaterThan(rest)
  expect(wheel.angleAt(3.7)).toBeCloseTo(rest, 4)
  expect(wheel.angleAt(3)).toBeCloseTo(rest - .12)
  const dt = 1e-6
  for (const time of [1, 3, 4, 5]) {
    expect(wheel.angleAt(time - dt)).toBeCloseTo(wheel.angleAt(time + dt), 4)
  }
  for (const time of [1, 4, 5]) {
    const incoming = (wheel.angleAt(time) - wheel.angleAt(time - dt)) / dt
    const outgoing = (wheel.angleAt(time + dt) - wheel.angleAt(time)) / dt
    expect(incoming).toBeCloseTo(outgoing, 4)
    expect(outgoing).toBeCloseTo(time === 4 ? 0 : 3, 4)
  }
})

test('invalid slots, overlapping stops and non-finite times are rejected', () => {
  const cases: SpinStop[][] = [[{ ...first, slot: 8 }], [{ ...first, slot: -.5 }], [{ ...first, start: 3 }],
    [{ ...first, resume: [2, 4] }], [{ ...first, resume: [3, 4] }], [{ ...first, resume: [4, Infinity] }],
    [first, { ...last, start: 4.9 }], [last, { start: 8, stop: 9, slot: 2 }]]
  for (const stops of cases) expect(() => new IndexedSpin(8, 1, stops)).toThrow(RangeError)
  for (const [slots, speed] of [[0, 1], [1.5, 1], [2, 0], [1, NaN]]) {
    expect(() => new IndexedSpin(slots, speed, [])).toThrow(RangeError)
  }
  expect(() => new IndexedSpin(8, 1, [], { recoil: 1 })).toThrow(RangeError)
  expect(() => new IndexedSpin(8, 1, []).angleAt(NaN)).toThrow(RangeError)
})
