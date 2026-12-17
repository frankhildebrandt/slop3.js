import { expect, test } from 'vitest'
import { FootfallClock } from '../src/audio/footfalls.js'

test('steps depend on distance, transitions produce a landing and a splash exactly once', () => {
  const clock = new FootfallClock()
  expect(clock.update('ground', .9, 1)).toBeUndefined()
  expect(clock.update('ground', .3, 1)?.event).toBe('step')
  clock.update('air', 0, 3)
  expect(clock.update('ground', 0, 1)?.event).toBe('land')
  expect(clock.update('swim', 0, 1)?.event).toBe('splash')
  expect(clock.update('swim', 0, 1)).toBeUndefined()
  expect(clock.update('swim', 1.5, 1)?.event).toBe('wade')
})
