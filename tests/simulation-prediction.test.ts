import { expect, test } from 'vitest'
import { PredictionClock } from '../src/simulation/prediction.js'

test('only an explicit reset moves predicted time backwards', () => {
  const clock = new PredictionClock(.1)
  clock.receive(2, 2000)
  expect(clock.sample(2050)).toBeCloseTo(2.05)
  expect(clock.sample(4000)).toBeCloseTo(2.1)
  clock.receive(1, 4100)
  expect(clock.sample(4110)).toBeCloseTo(2.1)
  clock.receive(1, 4200, true)
  expect(clock.sample(4190)).toBe(1)
})
