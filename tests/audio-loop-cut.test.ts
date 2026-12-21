import { expect, test } from 'vitest'
import { loopPreview } from '../examples/audio-loop-cut.js'
import { LoopCut } from '../src/audio/loop-cut.js'

const range = { start: .5, frames: 12, fps: 24, sampleRate: 16, leadIn: .1875 }

test('a pickup replaces the tail without dropping a frame or changing the source', () => {
  const cut = new LoopCut(range)
  const pcm = Float32Array.from({ length: 16 }, (_, i) => i)
  const result = cut.channel(pcm)
  expect([...result.slice(0, 6)]).toEqual([8, 9, 10, 11, 12, 13])
  expect(result[6]).toBeCloseTo((14 + 6) * Math.SQRT1_2)
  expect(result[7]).toBe(7)
  expect(pcm[7]).toBe(7)
  expect(pcm[15]).toBe(15)
  expect(cut.channel(pcm.map(a => -a))).toEqual(result.map(a => -a))
  expect(() => cut.channel(pcm.subarray(1))).toThrow(RangeError)
})

test('round to the sample grid once, including at a fractional frame rate', () => {
  const fps = 30000 / 1001
  const cut = new LoopCut({ ...range, frames: 100, fps, sampleRate: 48000 })
  expect(cut.length).toBe(160160)
  expect(cut.duration).toBe(100 / fps)
  expect(cut.picture(100, 8).pickup).toBe(cut.picture(0, 8).time)
  expect(cut.picture(100, 8).mix).toBe(1)
  expect(cut.picture(96, 8).mix).toBe(.5)
  expect(cut.picture(90, 8).mix).toBe(0)
  expect(cut.picture(90, 8).pickup).toBe(range.start - range.leadIn)
})

test('a short audio pickup can hold the returning picture before the dissolve ends', () => {
  const { picture, pcm } = loopPreview(new Float32Array(60000), 48000, .01)
  expect(pcm.length).toBe(48000)
  expect(picture(28).pickup).toBeCloseTo(.24)
  expect(picture(30).pickup).toBe(.25)
  expect(picture(28).mix).toBeGreaterThan(.5)
})

test('fail on unavailable pickups, invalid rates and out of range frames', () => {
  for (const bad of [{ leadIn: .6 }, { leadIn: .01 }, { start: Infinity }, { leadIn: .5 },
    { fps: 0 }, { frames: 3.5 }, { sampleRate: NaN }]) {
    expect(() => new LoopCut({ ...range, ...bad })).toThrow(RangeError)
  }
  const cut = new LoopCut(range)
  expect(() => cut.picture(13, 2)).toThrow(RangeError)
  expect(() => cut.picture(1, 0)).toThrow(RangeError)
})
