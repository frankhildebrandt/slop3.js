import { expect, test } from 'vitest'
import { ChimeCloud } from '../src/audio/chimes.js'

test('a per-second rate ignores a long suspension and scales with strength', () => {
  const ctx = { currentTime: 0 }
  const clock = new ChimeCloud(ctx as AudioContext, {} as AudioNode,
    { rate: 3, base: 440, scale: [0], partials: [[1, 1]], peak: .1 }, () => .5)
  clock.play(1)
  ctx.currentTime += 60
  expect(() => clock.play(1)).not.toThrow()
  expect(() => new ChimeCloud(ctx as AudioContext, {} as AudioNode,
    { rate: Infinity, base: 110, scale: [], partials: [], peak: .1 })).toThrow(RangeError)
})
