import { expect, test } from 'vitest'
import { PhaseChoices } from '../src/simulation/phase-choices.js'

test('choose the same weighted phases after a seek and skip repeats where possible', () => {
  const options = [['a', 1], ['b', 2], ['c', 3]] as const
  const phases = new PhaseChoices(options, 537)
  const values = Array.from({ length: 30 }, (_, index) => phases.at(index))
  expect(values.every((value, i) => value !== values[i - 1])).toBe(true)
  expect(new PhaseChoices(options, 537).at(21)).toBe(values[21])
  expect(new PhaseChoices([[0, 1]], 1).at(17)).toBe(0)
  expect(() => new PhaseChoices([['a', 0]], 4)).toThrow(RangeError)
})
