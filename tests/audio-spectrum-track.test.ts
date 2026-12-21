import { expect, test } from 'vitest'
import { SpectrumTrack } from '../src/audio/spectrum-track.js'

test('captures reused frames and keeps earlier output independent of later reads and pushes', () => {
  const track = new SpectrumTrack(30, { release: 0 })
  expect(track.band(0, 1)).toHaveLength(0)
  expect(track.flux()).toHaveLength(0)
  const frame = new Float32Array(2)
  for (const pair of [[0, 0], [1, 0], [0, .4], [.5, .5]]) {
    frame.set(pair)
    track.push(frame)
  }
  frame.fill(0)
  expect(track.length).toBe(4)
  const low = track.band(0, 1)
  expect([...low]).toEqual([0, 1, 0, .5])
  expect(track.band(1, 2)[2]).toBeCloseTo(.8)
  expect(track.band(0, 2)[3]).toBeCloseTo(Math.SQRT1_2)
  track.push(frame)
  expect(low).toHaveLength(4)
  low.fill(0)
  expect(track.band(0, 1)[1]).toBe(1)
})

test('positive flux ignores falling bins even when a different note arrives in the same frame', () => {
  const track = new SpectrumTrack(30, { release: 0 })
  for (const pair of [[1, 0], [0, .5], [0, .2], [1, .2], [0, 0]]) track.push(Float32Array.from(pair))
  expect([...track.flux()]).toEqual([0, .5, 0, 1, 0])
})

test('attack is immediate and release takes the same time at different frame rates', () => {
  for (const fps of [20, 40, 100]) {
    const track = new SpectrumTrack(fps, { release: .2, highQuantile: 1 })
    for (let i = 0; i <= fps; i++) track.push(Float32Array.of(i === 1 ? 1 : 0))
    for (const curve of [track.band(0, 1), track.flux()]) {
      expect(curve[1]).toBe(1)
      expect(curve[1 + fps / 5]).toBeCloseTo(Math.exp(-1), 6)
    }
  }
})

test('relative motion rejects a steady floor, clips outliers and leaves quiet fluctuations small', () => {
  const track = new SpectrumTrack(30, { release: 0 })
  for (let i = 0; i < 100; i++) {
    track.push(Float32Array.of(.7, i === 99 ? 1 : i % 2 ? .4 : .2, i % 2 ? .0045 : 0))
  }
  expect(track.band(0, 1).every(level => level === 0)).toBe(true)
  expect([...track.band(1, 2).slice(-3)]).toEqual([1, 0, 1])
  expect(track.band(2, 3)[1]).toBeCloseTo(.1)
})

test('rejects invalid levels, dimensions and settings before changing the recording', () => {
  for (const fps of [0, -1, Infinity, NaN]) expect(() => new SpectrumTrack(fps)).toThrow(RangeError)
  for (const options of [{ release: -1 }, { release: Infinity }, { lowQuantile: .99 }, { highQuantile: 1.1 },
    { minRange: 0 }, { lowQuantile: -.1 }]) expect(() => new SpectrumTrack(30, options)).toThrow(RangeError)
  const track = new SpectrumTrack(30)
  track.push(Float32Array.of(0))
  for (const values of [[], [0, 1], [1.01], [-.001], [NaN]]) {
    expect(() => track.push(Float32Array.from(values))).toThrow(RangeError)
  }
  for (const [first, end] of [[-1, 1], [0, 0], [.5, 1], [0, 2]]) expect(() => track.band(first, end)).toThrow(RangeError)
  expect(track.length).toBe(1)
  expect([...track.flux()]).toEqual([0])
})
