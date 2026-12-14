import { expect, test } from 'vitest'
import { rowingStroke } from '../src/animation/rowing.js'

const rig = { sweep: [-.5, .9], lift: [.4, -.8], rest: [.2, -.1], feather: 2 } as const
const stroke = rowingStroke(rig)

test('one turn travels through catch, pull, release and recovery', () => {
  expect(stroke(1, 0).sweep).toBeCloseTo(-.5)
  expect(stroke(1, .25).lift).toBeCloseTo(-.8)
  expect(stroke(1, .5).sweep).toBeCloseTo(.9)
  expect(stroke(1, .75).lift).toBeCloseTo(.4)
  expect(stroke(1, -.25).lift).toBeCloseTo(stroke(1, .75).lift)
})

test('mirror both angles and blend the rest position independently of phase', () => {
  const a = stroke(-1, .3, .4), b = stroke(1, .3, .4)
  expect(a.sweep).toBe(-b.sweep)
  expect(a.lift).toBe(-b.lift)
  expect(stroke(-1, .8, 0)).toEqual({ sweep: -.2, lift: .1 })
  expect(stroke(1, .25, .5).lift).toBeCloseTo(-.45)
})

test('rejects a singular or nonfinite rig before the first sample', () => {
  for (const feather of [0, -1, Infinity, NaN]) expect(() => rowingStroke({ ...rig, feather })).toThrow(RangeError)
  expect(() => rowingStroke({ ...rig, sweep: [0, NaN] })).toThrow(RangeError)
})
