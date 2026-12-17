import { expect, test } from 'vitest'
import { impact, crackle, granularTap } from '../src/audio/textures.js'

test('textures produce finite, reproducible mono PCM with a silent tail', () => {
  const pulse = impact(22050, .6, 9, [5100, 160], [70, 30])
  const hiss = crackle(22050, .5, 1, 2000, 24)
  const tap = granularTap(22050, 2, 130)
  expect(tap).toEqual(granularTap(22050, 2, 130))
  expect(hiss.length).toBe(11025)
  for (const pcm of [pulse, hiss, tap]) {
    expect(pcm.every(Number.isFinite)).toBe(true)
    expect(pcm.some(n => Math.abs(n) > .05)).toBe(true)
    expect(Math.abs(pcm.at(-1)!)).toBe(0)
  }
})
