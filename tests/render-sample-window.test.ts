import { expect, test } from 'vitest'
import { SampleWindow } from '../src/render/sample-window.js'

test('reuse a stable field only within the same source, mode, revision and vertical band', () => {
  const grid = new SampleWindow(2, .25)
  const world = {}
  expect(grid.advance(world, -5, 8, 0, 2, 9)).toEqual({ x: -5, z: 8 })
  expect(grid.advance(world, -3, 9, .25, 2, 9)).toBeUndefined()
  expect(grid.advance(world, -3, 9, .26, 2, 9)).toEqual({ x: -3, z: 9, dx: 2, dz: 1 })
  expect(grid.advance(world, -3, 9, .52, 2, 9)).toBeUndefined()
  expect(grid.advance(world, -2, 9, .53, 2, 10)).toBeUndefined()
  expect(grid.advance(world, -2, 9, .78, 2, 10)).toEqual({ x: -2, z: 9 })
  expect(grid.advance(world, -2, 9, .79, 3, 10)).toEqual({ x: -2, z: 9 })
  expect(grid.advance(world, -2, 9, 2, 3, 10, 8)).toEqual({ x: -2, z: 9 })
  expect(grid.advance(world, -2, 6, 2, 3, 10, 8)).toEqual({ x: -2, z: 6, dx: 0, dz: -3 })
  expect(grid.advance({}, -2, 6, 2, 3, 10, 8)).toEqual({ x: -2, z: 6 })
})

test('refresh an unversioned source on every deadline and on clock reversal', () => {
  const grid = new SampleWindow(1, 1)
  const sky = {}
  grid.advance(sky, 0, 0, 4)
  expect(grid.advance(sky, 0, 0, 6)).toEqual({ x: 0, z: 0 })
  expect(grid.advance(sky, 0, 0, 3)).toEqual({ x: 0, z: 0 })
  expect(() => new SampleWindow(-1, 2)).toThrow(RangeError)
  expect(() => new SampleWindow(1, NaN)).toThrow(RangeError)
})
