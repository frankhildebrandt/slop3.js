import { expect, test } from 'vitest'
import { compass } from '../examples/animation-cue-track.js'
import { CueTrack } from '../src/animation/cue-track.js'

test('exact boundaries switch captions and the end clears the last one', () => {
  const track = new CueTrack([[-1, 'ready'], [.5, 'go']], 3)
  expect(track.at(-1.01)).toBeUndefined()
  expect(track.at(.5)).toEqual({ value: 'go', index: 1, start: .5, end: 3, age: 0, remaining: 2.5, progress: 0 })
  expect(track.at(3)).toBeUndefined()
  expect(track.at(-.25)?.progress).toBe(.5)
})

test('cue timing is a snapshot and delayed responses survive reverse seeks', () => {
  const entries: [number, number][] = [[.2, 0], [2, 1]]
  const cues = new CueTrack(entries, 3)
  entries[0][0] = 9
  expect(cues.at(.2)?.value).toBe(0)
  expect(compass(4.5)?.reply).toBe(1)
  expect(compass(1.6)?.reply).toBe(0)
  expect(compass(6)).toBeUndefined()
})

test('reject invalid cue windows and queries', () => {
  expect(() => new CueTrack([], 2)).toThrow(RangeError)
  for (const t of [0, -1, 2, NaN, Infinity]) expect(() => new CueTrack([[0, 1], [t, 2]], 2)).toThrow(RangeError)
  expect(() => new CueTrack([[0, null]], Infinity)).toThrow(RangeError)
  expect(() => compass(NaN)).toThrow(RangeError)
})
