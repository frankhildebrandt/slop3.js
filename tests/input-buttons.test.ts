import { expect, test } from 'vitest'
import { Buttons, DoubleTap } from '../src/input/buttons.js'

test('a short press survives release until sampled exactly once and a held button stays down', () => {
  const keys = new Buttons()
  expect(keys.press('A', true)).toBe(true)
  expect(keys.press('A')).toBe(false)
  keys.release('A')
  expect(keys.take('A')).toEqual({ pressed: true, held: false, modified: true })
  expect(keys.take('A').pressed).toBe(false)
  keys.press('D')
  expect(keys.axis('D', 'A')).toBe(1)
  keys.take('D')
  expect(keys.take('D').held).toBe(true)
  keys.clear()
  expect(keys.has('D')).toBe(false)
  const tap = new DoubleTap(300)
  expect([0, 300, 400, 705, 706].map(time => tap.press(time))).toEqual([false, true, false, false, true])
})
