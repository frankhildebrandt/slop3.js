import { expect, test } from 'vitest'
import { GridTrack, pointOnTurn, railTurn } from '../src/geometry/grid-track.js'

test('quadratic rounding fits short segments and keeps the measured route offsets', () => {
  const grid: [number, number][] = [[0, 0], [8, 0], [8, 4]]
  const turn = railTurn(grid, 1, 5)!
  expect(turn.radius).toBe(2)
  expect(pointOnTurn(turn, .5)).toEqual([8, 1])
  const track = new GridTrack(grid, 5)
  expect(track.at(8)).toEqual([8, 1])
  expect(track.length).toBe(12)
  expect(track.at(-4, true)).toEqual(track.at(8))
})
