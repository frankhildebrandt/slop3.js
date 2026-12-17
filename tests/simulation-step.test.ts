import { expect, test } from 'vitest'
import { FixedStep } from '../src/simulation/step.js'

test('frame debt is capped, and a reset during a tick stops catch-up', () => {
  const ticks = new FixedStep(.125, 3)
  let calls = 0
  ticks.advance(1, () => { calls++ })
  expect(calls).toBe(3)
  ticks.advance(.0625, () => { calls++ })
  expect(ticks.blend).toBe(.5)
  ticks.advance(.4, () => { ticks.reset(); calls++ })
  expect(ticks.blend).toBe(0)
  expect(calls).toBe(4)
  expect(() => new FixedStep(0, 3)).toThrow(RangeError)
})
