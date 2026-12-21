import { expect, test } from 'vitest'
import { BeatGrid, type BeatAnchor } from '../src/audio/beat-grid.js'

test('keeps the recorded downbeats and extrapolates the first and last tempo', () => {
  const anchors: [number, number][] = [[.25, 0], [2.25, 4], [3.25, 8], [5.25, 10]]
  const grid = new BeatGrid(anchors)
  anchors[1][0] = 900
  for (const [seconds, beat] of [[-1.25, -3], [.25, 0], [2.25, 4], [2.625, 5.5], [3.25, 8], [5.25, 10], [7, 11.75]]) {
    expect(grid.beatAt(seconds)).toBe(beat)
    expect(grid.timeAt(beat)).toBe(seconds)
  }
})

test('fast and slow passages round-trip in arbitrary seek order', () => {
  const anchors = Array.from({ length: 1024 }, (_, i): BeatAnchor => [i * .23 + .03 * Math.cos(i), i - 4.5])
  const grid = new BeatGrid(anchors)
  for (const index of [901, 3, 0, 1023, 81, 612, 544]) {
    const [time, beat] = anchors[index]
    expect(grid.beatAt(time)).toBe(beat)
    expect(grid.timeAt(beat)).toBe(time)
    expect(grid.timeAt(grid.beatAt(time - .05))).toBeCloseTo(time - .05, 10)
  }
})

test('requires a one-to-one mapping and finite positions', () => {
  const cases: BeatAnchor[][] = [[], [[0, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0]], [[1, 0], [0, 1]],
    [[0, 1], [1, -1]], [[0, NaN], [1, 1]], [[0, 0], [Infinity, 1]]]
  for (const anchors of cases) expect(() => new BeatGrid(anchors)).toThrow(RangeError)
  const grid = new BeatGrid([[0, 0], [1, 1]])
  expect(() => grid.beatAt(Infinity)).toThrow(RangeError)
  expect(() => grid.timeAt(NaN)).toThrow(RangeError)
})
