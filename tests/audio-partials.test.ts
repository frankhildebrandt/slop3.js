import { expect, test } from 'vitest'
import { ring, voiceOrganPipe, voiceBowl } from '../src/audio/partials.js'

test('partials honour onset and both synthesized voices end in silence', () => {
  expect(ring(-.25, 1, [[1, 1, 0]])).toBe(0)
  expect(ring(.25, 1, [[1, .5, 0]])).toBeCloseTo(.5)
  for (const voice of [voiceOrganPipe, voiceBowl]) {
    const pcm = new Float32Array(4000)
    voice(pcm, 8000, 220)
    expect(pcm.some(x => Math.abs(x) > .3)).toBe(true)
    expect(Math.abs(pcm.at(-1)!)).toBe(0)
  }
})
