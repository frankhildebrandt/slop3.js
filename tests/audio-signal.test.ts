import { expect, test } from 'vitest'
import { generator, normalize, pole, sweep } from '../src/audio/signal.js'

test('seeded noise, an exponential glide and peak normalization are deterministic even without a fade', () => {
  const rand = generator(7)
  expect(rand()).toBe(generator(7)())
  expect(normalize(new Float32Array([0, -2, 1, .5]), 1, 2)).toEqual(new Float32Array([0, -1, .25, 0]))
  expect(normalize(new Float32Array([0, 1]), .5, 0)[1]).toBe(.5)
  expect(pole(0, 48000)).toBe(0)
  expect(sweep(.25, 1, 1, 10)).toBeCloseTo(1)
})
