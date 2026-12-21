import { expect, test } from 'vitest'
import { strip } from '../examples/audio-level-bars.js'
import { levelBars } from '../src/audio/level-bars.js'

test('share a transient across the exact boundary instead of hiding one of its neighbours', () => {
  const bars = levelBars([0, 1, 0], 2)
  expect(bars[0]).toBeCloseTo(1 / 3)
  expect(bars[1]).toBeCloseTo(1 / 3)
  expect([...levelBars([0, 1], 3)]).toEqual([0, .5, 1])
  expect([...levelBars([.5], 4)]).toEqual([.5, .5, .5, .5])
})

test('seeking at different widths preserves the overall mean', () => {
  for (const n of [3, 17, 74, 257, 480]) {
    const levels = strip(n, .6)
    expect(levels.reduce((sum, v) => sum + v, 0) / n).toBeCloseTo(strip(1, .6)[0], 6)
  }
})

test('reject missing data, invalid bin counts and out-of-range levels', () => {
  for (const levels of [[], [NaN], [-.1], [1.01]]) expect(() => levelBars(levels, 2)).toThrow(RangeError)
  for (const n of [0, -1, 1.5, Infinity]) expect(() => levelBars([0], n)).toThrow(RangeError)
})
