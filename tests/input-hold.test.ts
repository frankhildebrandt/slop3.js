import { expect, test } from 'vitest'
import { HoldCycle } from '../src/input/hold.js'

test('blocked holds report once per press, then a repeat cadence restarts after release', () => {
  const hold = new HoldCycle(1, .2, .4)
  expect(hold.step(.1, true, true)).toBe('blocked')
  expect(hold.step(.2, true, true)).toBeUndefined()
  expect(hold.step(.2, true)).toBe('pulse')
  expect(hold.step(.2, true)).toBeUndefined()
  expect(hold.progress).toBeCloseTo(.4)
  expect(hold.step(.21, true)).toBe('pulse')
  hold.step(0, false)
  expect(hold.progress).toBe(0)
  expect(hold.step(0, true, true)).toBe('blocked')
})
