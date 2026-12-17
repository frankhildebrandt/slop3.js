import { expect, test } from 'vitest'
import { VariationPicker } from '../src/simulation/selection.js'

test('each key excludes its own previous choice without redrawing or consuming singletons', () => {
  let draws = 0
  const picker = new VariationPicker<string>(() => { draws++; return 0 })
  expect(picker.pick('a', ['x', 'y'])).toBe('x')
  expect(picker.pick('b', ['x', 'y'])).toBe('x')
  expect(picker.pick('a', ['x', 'y'])).toBe('y')
  expect(picker.pick('a', ['z'])).toBe('z')
  expect(draws).toBe(3)
  expect(() => picker.pick('a', [])).toThrow(RangeError)
})
