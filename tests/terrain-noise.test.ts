import { expect, test } from 'vitest'
import { hashAt, noise, seedHash } from '../src/terrain/noise.js'

test('UTF-16 seeds and negative coordinates preserve existing generated worlds', () => {
  expect(seedHash('Eis🏔️')).toBe(1024423637)
  expect(hashAt(-9, 42, 317, 12)).toBe(.07418737118132412)
  expect(noise(-2.2, 6.43, 741)).toBe(.7684170661496055)
  expect(noise(-9, 317, 12)).toBe(hashAt(-9, 0, 317, 12))
})
