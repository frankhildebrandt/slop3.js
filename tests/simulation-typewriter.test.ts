import { expect, test } from 'vitest'
import { Typewriter } from '../src/simulation/typewriter.js'

test('reveal whole code points, spend sentence pauses and permit skipping', () => {
  const text = new Typewriter('🪐! Go', 10, 4)
  expect(text.advance(.1)).toBe(true)
  expect(text.visible).toBe('🪐')
  text.advance(.1)
  expect(text.advance(.3)).toBe(false)
  expect(text.visible).toBe('🪐!')
  text.advance(.1)
  expect(text.visible).toBe('🪐! ')
  text.finish()
  expect(text.done).toBe(true)
  expect(text.advance(.5)).toBe(false)
})
